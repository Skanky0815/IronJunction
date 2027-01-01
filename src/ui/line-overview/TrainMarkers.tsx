import { type MapScene, type Spot } from './map-scene';
import { MapButton } from './MapFrame';

import type { OverviewLine, OverviewTrain } from './line-overview-view';
import {
  arrowOf,
  courseOf,
  placePlates,
  plateWidth,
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
  const width = plateWidth(train);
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

function Offers({ course, focus }: { course: Course; focus: LineFocus }) {
  const { name, offers } = course.line;
  if (!offers.length) return null;
  const { x, y } = course.to;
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

function Corridor({
  course,
  focus,
  plates,
}: {
  course: Course;
  focus: LineFocus;
  plates: Map<OverviewTrain, Spot>;
}) {
  const { id, trains } = course.line;
  return (
    <g data-testid={`line-corridor-${id}`}>
      {trains.map((train) => (
        <TrainMarker
          key={train.consistId}
          {...{ course, train, focus }}
          at={plates.get(train)!}
          point={pointOn(course, train.fromHome)}
        />
      ))}
      <Offers course={course} focus={focus} />
    </g>
  );
}

export function TrainMarkers(props: {
  scene: MapScene;
  home?: string;
  lines: OverviewLine[];
  focus: LineFocus;
}) {
  const spotOf = (id: string) => props.scene.places.find((p) => p.id === id);
  const courses = props.lines.flatMap((line) => {
    const from = spotOf(line.origin ?? props.home ?? '');
    const to = spotOf(line.neighbourId);
    if (!from || !to) return [];
    return [courseOf(line, from, to)];
  });
  const plates = placePlates(courses, props.scene);
  return courses.map((course) => (
    <Corridor
      key={course.line.id}
      course={course}
      focus={props.focus}
      plates={plates}
    />
  ));
}
