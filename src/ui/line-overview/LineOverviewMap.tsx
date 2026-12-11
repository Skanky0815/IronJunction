import type { CSSProperties } from 'react';
import type { IndustryId } from '../../shared/types';
import type { OverviewLine, OverviewTrain } from './line-overview-view';
import { GERMANY_CITIES, GERMANY_PATH, GERMANY_VIEWBOX } from './germany-1920';

const CENTER = 50;
const GAP = 7;
const REACH = 32;

export type LineFocus = {
  hover: (id: string | null) => void;
  toggle: (id: string) => void;
  pickStation: (id: IndustryId) => void;
  active: string | null;
  station: IndustryId | null;
};

function xOf(line: OverviewLine, fromFalkenried: number) {
  const sign = line.side === 'west' ? -1 : 1;
  return CENTER + sign * (GAP + fromFalkenried * REACH);
}

function arrow(line: OverviewLine, t: OverviewTrain) {
  const towardRight = (line.side === 'west') === (t.direction === 'inbound');
  return towardRight ? '▶' : '◀';
}

function Backdrop() {
  return (
    <svg
      className="line-map-backdrop"
      viewBox={GERMANY_VIEWBOX}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <path d={GERMANY_PATH} />
      {GERMANY_CITIES.map((c) => (
        <g key={c.name}>
          <circle cx={c.x} cy={c.y} r={0.6} />
          <text x={c.x + 1.2} y={c.y + 0.8}>
            {c.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

function placement(line: OverviewLine, train: OverviewTrain, index?: number) {
  if (index === undefined) return undefined;
  return {
    left: `${xOf(line, train.fromFalkenried)}%`,
    '--lane': index % 2,
  } as CSSProperties;
}

function focusHandlers(focus: LineFocus, id: string) {
  return {
    onPointerEnter: () => focus.hover(id),
    onPointerLeave: () => focus.hover(null),
    onFocus: () => focus.hover(id),
    onBlur: () => focus.hover(null),
    onClick: () => focus.toggle(id),
  };
}

function TrainMarker(props: {
  line: OverviewLine;
  train: OverviewTrain;
  index?: number;
  focus: LineFocus;
}) {
  const { line, train, index, focus } = props;
  const id = train.consistId;
  const state = train.waiting ? 'is-waiting' : 'is-running';
  return (
    <button
      type="button"
      className={`line-train ${state} is-${line.side} ${focus.active === id ? 'is-active' : ''}`}
      style={placement(line, train, index)}
      data-testid={`line-train-${id}`}
      aria-label={`${train.label}, ${train.route}, ${train.status}`}
      aria-pressed={focus.active === id}
      {...focusHandlers(focus, id)}
    >
      {train.waiting && <i aria-hidden="true" className="line-train-halt" />}
      <span aria-hidden="true">{arrow(line, train)}</span>
      {train.label}
    </button>
  );
}

function SectionMarks({ line }: { line: OverviewLine }) {
  const marks = Array.from({ length: line.sections - 1 }, (_, i) => i + 1);
  return marks.map((k) => (
    <i
      key={k}
      className="line-block-mark"
      style={{ left: `${xOf(line, 1 - k / line.sections)}%` }}
      aria-hidden="true"
    />
  ));
}

function Track({ line }: { line: OverviewLine }) {
  const left = Math.min(xOf(line, 0), xOf(line, 1));
  return (
    <>
      <i
        className="line-track"
        style={{ left: `${left}%`, width: `${REACH}%` }}
        aria-hidden="true"
      />
      <SectionMarks line={line} />
    </>
  );
}

function Offers(props: { line: OverviewLine; focus: LineFocus }) {
  const { line, focus } = props;
  if (!line.offers.length) return null;
  return (
    <ul className="line-offers" aria-label={`Wartet in ${line.name}`}>
      {line.offers.map((t) => (
        <li key={t.consistId}>
          <TrainMarker line={line} train={t} focus={focus} />
        </li>
      ))}
    </ul>
  );
}

function Neighbour(props: { line: OverviewLine; focus: LineFocus }) {
  const { line, focus } = props;
  const picked = focus.station === line.neighbourId;
  return (
    <div
      className="line-station is-neighbour"
      style={{ left: `${xOf(line, 1)}%` }}
    >
      <button
        type="button"
        aria-label={`Bahnhof ${line.name}`}
        aria-pressed={picked}
        className={picked ? 'is-active' : ''}
        onClick={() => focus.pickStation(line.neighbourId)}
      >
        <b>{line.name}</b>
        <small>{line.load}</small>
      </button>
      <Offers line={line} focus={focus} />
    </div>
  );
}

function Corridor(props: { line: OverviewLine; focus: LineFocus }) {
  const { line, focus } = props;
  return (
    <div className="line-corridor" data-testid={`line-corridor-${line.id}`}>
      <Track line={line} />
      {line.trains.map((t, i) => (
        <TrainMarker
          key={t.consistId}
          line={line}
          train={t}
          index={i}
          focus={focus}
        />
      ))}
      <Neighbour {...props} />
    </div>
  );
}

export function LineOverviewMap(props: {
  lines: OverviewLine[];
  focus: LineFocus;
}) {
  return (
    <div className="line-map">
      <Backdrop />
      <div className="line-station is-home" style={{ left: `${CENTER}%` }}>
        <b>Falkenried</b>
      </div>
      {props.lines.map((line) => (
        <Corridor key={line.id} line={line} focus={props.focus} />
      ))}
    </div>
  );
}
