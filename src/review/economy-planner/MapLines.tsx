import type { Commodity } from '../../shared/types';
import { commodityName } from '../../shared/commodity-name';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import { GOODS_COLORS } from './goods-colors';
import { arrowHead, lanes, type Lane } from './map-geometry';
import type { Line, Point } from './model';
import type { SectionLoad } from './traffic';
import type { Planner } from './use-planner';

export type Place = (station: string) => Point & { height: number };

export function lineClass(line: Line) {
  const marks = [
    `is-${line.kind}`,
    line.incomplete && 'is-one-sided',
    line.planned && 'is-planned',
    (!line.freight || line.closed) && 'is-passenger',
  ];
  return ['map-line', ...marks.filter(Boolean)].join(' ');
}

function Track(props: { planner: Planner; line: Line; place: Place }) {
  const { planner, line, place } = props;
  const [a, b] = [place(line.a), place(line.b)];
  const at = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  const { selection, select } = planner;
  const picked = selection?.kind === 'line' && selection.id === line.id;
  return (
    <g
      className={picked ? 'is-picked' : ''}
      data-line={line.id}
      onClick={() => select({ kind: 'line', id: line.id })}
    >
      <line {...at} className="map-line-hit" />
      <line {...at} className={lineClass(line)} />
    </g>
  );
}

function Arrow({ lane, faded }: { lane: Lane; faded: boolean }) {
  const { start, end, commodity } = lane;
  const color = GOODS_COLORS[commodity];
  return (
    <g
      className={`goods-arrow ${faded ? 'is-faded' : ''}`}
      data-flow={lane.key}
    >
      <title>
        {commodityName(commodity)}: {tonnes(lane.tonnes)} je Tag, etwa{' '}
        {lane.wagons} Wagen
      </title>
      <line
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke={color}
        strokeWidth="3"
      />
      <polygon points={arrowHead(lane)} fill={color} />
    </g>
  );
}

function Label({ lane, faded }: { lane: Lane; faded: boolean }) {
  const { label, commodity } = lane;
  return (
    <foreignObject
      className={`goods-arrow ${faded ? 'is-faded' : ''}`}
      x={label.x - 40}
      y={label.y - 9}
      width="80"
      height="18"
    >
      <span
        className="goods-label"
        style={{ borderColor: GOODS_COLORS[commodity] }}
      >
        <CommodityIcon id={commodity} size={13} preview />
        {tonnes(lane.tonnes)}
      </span>
    </foreignObject>
  );
}

function highlighted(planner: Planner, section: SectionLoad, lane: Lane) {
  const { selection, analysis } = planner;
  if (selection?.kind !== 'site') return true;
  return analysis.flows.some(
    (f) =>
      [f.from.id, f.to.id].includes(selection.id) &&
      f.commodity === lane.commodity &&
      f.assigned > 0 &&
      f.route?.some(
        (s) => lane.key === `${section.line.id}:${s.from}:${f.commodity}`,
      ),
  );
}

export function MapLines(props: {
  planner: Planner;
  place: Place;
  size: [number, number];
}) {
  const { planner, place, size } = props;
  const { filter } = planner;
  const { sections } = planner.scene;
  const shown = (id: Commodity) => !filter.length || filter.includes(id);
  const drawn = sections.flatMap((section) =>
    lanes(section, place, shown).map((lane) => ({
      lane,
      faded: !highlighted(planner, section, lane),
    })),
  );
  return (
    <svg width={size[0]} height={size[1]} aria-label="Strecken und Warenläufe">
      {sections.map(({ line }) => (
        <Track key={line.id} planner={planner} line={line} place={place} />
      ))}
      {drawn.map((d) => (
        <Arrow key={d.lane.key} {...d} />
      ))}
      {drawn.map((d) => (
        <Label key={d.lane.key} {...d} />
      ))}
    </svg>
  );
}
