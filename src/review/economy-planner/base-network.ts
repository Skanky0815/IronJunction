import { stationLevels } from '../../levels/catalog';
import { NEIGHBOURS, type Connection } from '../../levels/network/rail-network';
import {
  lineId,
  type Draft,
  type Line,
  type PlannedLine,
  type PlanNetwork,
  type Point,
  type StationNode,
} from './model';
import { hasLevel, PORTALS, portalsComplete, PortalUse } from './portals';

const LAYOUT: Record<string, Point> = {
  grossstadt: { x: 100, y: 110 },
  eichenfeld: { x: 590, y: 80 },
  westhafen: { x: 350, y: 330 },
  rosenburg: { x: 830, y: 300 },
  oststadt: { x: 1060, y: 170 },
  falkenried: { x: 300, y: 700 },
  lindenau: { x: 760, y: 590 },
  kleinwalde: { x: 1060, y: 690 },
};
const MAIN_LINES = new Set([
  'grossstadt~westhafen',
  'rosenburg~westhafen',
  'oststadt~rosenburg',
  'eichenfeld~rosenburg',
  'eichenfeld~westhafen',
]);

function fallback(index: number): Point {
  return { x: 100 + (index % 6) * 190, y: 850 };
}

export const BASE_STATIONS: readonly StationNode[] = Object.keys(
  NEIGHBOURS,
).map((id, i) => ({
  id,
  name: NEIGHBOURS[id].name,
  kind: hasLevel(id) ? 'playable' : 'virtual',
  administration: stationLevels.find((l) => l.id === id)?.menu.region ?? null,
  ...(LAYOUT[id] ?? fallback(i)),
}));

function baseLine(from: string, { neighbour, segment }: Connection): Line {
  const id = lineId(from, neighbour);
  const [a, b] = id.split('~');
  const portals = PORTALS.filter((p) =>
    [`${a}:${b}`, `${b}:${a}`].includes(p.id),
  );
  return {
    id,
    a,
    b,
    meters: segment.meters,
    kind: MAIN_LINES.has(id) ? 'main' : 'branch',
    freight: portals.every((p) => p.freight),
    incomplete: !portalsComplete(a, b, portals),
    planned: false,
    closed: false,
  };
}

const declared = stationLevels.flatMap((level) =>
  level.links.connections.map((c) => baseLine(level.id, c)),
);
export const BASE_LINES: readonly Line[] = [
  ...new Map(declared.map((l) => [l.id, l])).values(),
];

function plannedLine(line: PlannedLine, use: PortalUse): Line {
  const { a, b, meters } = line;
  const base: Line = {
    id: lineId(a, b),
    a,
    b,
    meters,
    kind: 'branch',
    freight: true,
    incomplete: false,
    planned: true,
    closed: false,
  };
  const portals = use.occupy(base, line.portals ?? []);
  const freight = !!portals?.every((p) => p.freight);
  return { ...base, freight, incomplete: !portals };
}

function linesOf(draft: Draft, use: PortalUse) {
  const base = draft.standalone ? [] : BASE_LINES;
  const kept = base.filter((l) => !draft.released.includes(l.id));
  const complete = kept.filter((l) => !l.incomplete);
  for (const line of complete) use.occupy(line);
  const known = new Set(complete.map((l) => l.id));
  const planned = draft.lines
    .filter((l) => !known.has(lineId(l.a, l.b)))
    .map((l) => plannedLine(l, use));
  const replaced = new Set(planned.map((l) => l.id));
  const open = kept.filter(
    (l) => l.incomplete && !replaced.has(l.id) && !use.blocked(l),
  );
  return [...complete, ...open, ...planned];
}

export function baseStations({ standalone }: Pick<Draft, 'standalone'>) {
  return standalone ? [] : BASE_STATIONS;
}

export function networkOf(draft: Draft): PlanNetwork {
  const planned = draft.stations.map((s, i): StationNode => ({
    ...s,
    kind: 'planned',
    administration: null,
    ...fallback(i),
  }));
  const use = new PortalUse();
  const lines = linesOf(draft, use).map((l) => ({
    ...l,
    ...draft.lineSettings[l.id],
  }));
  return {
    stations: [...baseStations(draft), ...planned].map((s) => ({
      ...s,
      ...draft.positions[s.id],
      administration: draft.administrations[s.id] ?? s.administration,
    })),
    lines,
    portals: draft.standalone
      ? []
      : PORTALS.map((p) => ({ ...p, line: use.lines.get(p.id) ?? null })),
  };
}
