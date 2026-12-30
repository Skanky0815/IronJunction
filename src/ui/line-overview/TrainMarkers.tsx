import { STATION_SCENE, type Spot } from './map-scene';
import { MapButton } from './MapFrame';
import { Distance } from './NetworkMap';
import type { OverviewLine, OverviewTrain } from './line-overview-view';
import {
  arrowOf,
  courseOf,
  plateAt,
  pointOn,
  type Course,
} from './train-places';

export type LineFocus = {
  hover: (id: string | null) => void;
  toggle: (id: string) => void;
  pickStation: (id: string) => void;
  active: string | null;
  station: string | null;
};
type MarkerProps = {
  course: Course;
  train: OverviewTrain;
  at: Spot;
  point?: Spot;
  focus: LineFocus;
};

function focusHandlers(focus: LineFocus, id: string) {
  return {
    onPointerEnter: () => focus.hover(id),
    onPointerLeave: () => focus.hover(null),
    onFocus: () => focus.hover(id),
    onBlur: () => focus.hover(null),
    onPick: () => focus.toggle(id),
  };
}

function Halt({ x, y }: Spot) {
  return <path className="line-train-halt" d={`M${x} ${y - 6}v12m5 -12v12`} />;
}

function Plate({ train, at, arrow }: MarkerProps & { arrow: string }) {
  const width = train.label.length * 10 + (train.waiting ? 48 : 32);
  const left = at.x - width / 2;
  return (
    <>
      <rect x={left} y={at.y - 15} width={width} height="30" rx="5" />
      {train.waiting && <Halt x={left + 10} y={at.y} />}
      <text x={at.x + (train.waiting ? 8 : 0)} y={at.y + 6}>
        <tspan aria-hidden="true">{arrow}</tspan> {train.label}
      </text>
    </>
  );
}

function TrainMarker(props: MarkerProps) {
  const { course, train, at, point, focus } = props;
  const id = train.consistId;
  const active = focus.active === id;
  const state = train.waiting ? 'is-waiting' : 'is-running';
  return (
    <MapButton
      label={`${train.label}, ${train.route}, ${train.status}`}
      className={`line-train ${state} ${active ? 'is-active' : ''}`}
      data-testid={`line-train-${id}`}
      aria-pressed={active}
      {...focusHandlers(focus, id)}
    >
      {point && (
        <>
          <line x1={point.x} y1={point.y} x2={at.x} y2={at.y} />
          <circle cx={point.x} cy={point.y} r="6" />
        </>
      )}
      <Plate {...props} arrow={arrowOf(course, train)} />
    </MapButton>
  );
}

function BlockMarks({ course }: { course: Course }) {
  const { sections } = course.line;
  const { x, y } = course.along;
  return Array.from({ length: sections - 1 }, (_, i) => {
    const at = pointOn(course, (i + 1) / sections);
    const mark = `M${at.x - y * 13} ${at.y + x * 13}l${y * 26} ${-x * 26}`;
    return <path key={i} className="line-block-mark" d={mark} />;
  });
}

function Offers({ course, focus }: { course: Course; focus: LineFocus }) {
  const { name, offers, neighbourId } = course.line;
  if (!offers.length) return null;
  const { x, y } = spotOf(neighbourId)!;
  return (
    <g role="list" aria-label={`Wartet in ${name}`}>
      {offers.map((train, i) => {
        const at = { x: x + 130, y: y + 38 + i * 36 };
        return (
          <g key={train.consistId} role="listitem">
            <TrainMarker {...{ course, train, at, focus }} />
            <text className="line-offer" x={at.x + 72} y={at.y + 5}>
              angeboten
            </text>
          </g>
        );
      })}
    </g>
  );
}

function spotOf(id: string) {
  return STATION_SCENE.places.find((p) => p.id === id);
}

function Corridor({ course, focus }: { course: Course; focus: LineFocus }) {
  const { id, neighbourId, trains } = course.line;
  const known = STATION_SCENE.lines.find(
    (l) => l.id.split('~').includes(neighbourId) && touches(l, course.from),
  );
  return (
    <g data-testid={`line-corridor-${id}`}>
      <BlockMarks course={course} />
      {known && (
        <Distance at={pointOn(course, 0.8)} kilometers={known.kilometers} />
      )}
      {trains.map((train, i) => (
        <TrainMarker
          key={train.consistId}
          {...{ course, train, focus }}
          at={plateAt(course, train.fromHome, i)}
          point={pointOn(course, train.fromHome)}
        />
      ))}
      <Offers course={course} focus={focus} />
    </g>
  );
}

function touches(line: { from: Spot; to: Spot }, at: Spot) {
  return line.from === at || line.to === at;
}

export function TrainMarkers(props: {
  home?: string;
  lines: OverviewLine[];
  focus: LineFocus;
}) {
  const from = props.home && spotOf(props.home);
  if (!from) return null;
  return props.lines.map((line) => {
    const to = spotOf(line.neighbourId);
    if (!to) return null;
    const course = courseOf(line, from, to);
    return <Corridor key={line.id} course={course} focus={props.focus} />;
  });
}
