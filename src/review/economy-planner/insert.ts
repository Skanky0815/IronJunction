import { addStation, placeStation, removeLine, setLine } from './draft';
import { cardHeight, overlaps, rowsAt } from './map-geometry';
import { lineId, type Draft, type PlannedLine, type Point } from './model';
import { PORTALS } from './portals';
import { regionAt } from './regions';

const RING = 40;
const NEW_HEIGHT = cardHeight(3);
const TURNS = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

const sideLines = ({ lines }: Draft, station: string) =>
  lines.filter((l) => l.a === station || l.b === station);

export function stopChoices(draft: Draft, line: PlannedLine) {
  const linked = new Set(
    [line.a, line.b].flatMap((end) =>
      sideLines(draft, end).flatMap((l) => [l.a, l.b]),
    ),
  );
  const near = [line.a, line.b].map((end) => regionAt(draft, end)?.hub);
  return draft.stations.filter((s) => {
    const own = sideLines(draft, s.id);
    const ends = own.length === 1 && [own[0].a, own[0].b];
    const spur = ends && (ends.includes(line.a) || ends.includes(line.b));
    return (
      s.id !== line.a &&
      s.id !== line.b &&
      near.includes(regionAt(draft, s.id)?.hub) &&
      own.length < 2 &&
      (spur || !linked.has(s.id))
    );
  });
}

function through(draft: Draft, line: PlannedLine, station: string) {
  const gone = sideLines(draft, station).map((l) => lineId(l.a, l.b));
  const old = lineId(line.a, line.b);
  const first = lineId(line.a, station);
  const second = lineId(station, line.b);
  return draft.flows.map((flow) => {
    if (flow.route?.some((id) => gone.includes(id)))
      return { ...flow, route: undefined };
    if (!flow.route?.includes(old)) return flow;
    let at = draft.sites.find((s) => s.id === flow.from.site)?.station;
    const route = flow.route.flatMap((id) => {
      const step = draft.lines.find((l) => lineId(l.a, l.b) === id);
      const forward = step?.a === at;
      at = forward ? step?.b : step?.a;
      if (id !== old) return [id];
      return forward ? [first, second] : [second, first];
    });
    return { ...flow, route };
  });
}

export function insertStop(draft: Draft, id: string, station: string): Draft {
  const line = draft.lines.find((l) => lineId(l.a, l.b) === id);
  if (!line || !stopChoices(draft, line).some((s) => s.id === station))
    return draft;
  const flows = through(draft, line, station);
  const setting = draft.lineSettings[id] ?? {};
  const [spur] = sideLines(draft, station);
  const cleared = spur ? removeLine(draft, lineId(spur.a, spur.b)) : draft;
  const { a, b } = line;
  const at = (end: string) =>
    line.portals?.filter((id) =>
      PORTALS.some((p) => p.id === id && p.station === end),
    );
  const step = line.meters < 2000 ? 1 : 1000;
  const half = Math.round(line.meters / 2 / step) * step;
  const parts = [
    { a, b: station, meters: half, portals: at(a) },
    { a: station, b, meters: line.meters - half, portals: at(b) },
  ];
  const open = removeLine(cleared, id);
  const joined = { ...open, flows, lines: [...open.lines, ...parts] };
  return parts.reduce((d, p) => setLine(d, lineId(p.a, p.b), setting), joined);
}

function freeSpot(draft: Draft, stations: string[], middle: Point): Point {
  const taken = stations.flatMap((id) => {
    const at = draft.positions[id];
    const height = cardHeight(rowsAt(draft.sites, id, 1));
    return at ? [{ ...at, height }] : [];
  });
  const spots = [0, 1, 2, 3, 4, 5, 6].flatMap((ring) =>
    TURNS.map(([dx, dy]) => ({
      x: Math.round(middle.x + dx * ring * RING),
      y: Math.round(middle.y + dy * ring * RING),
      height: NEW_HEIGHT,
    })),
  );
  const free = spots.find(
    (s) => s.x >= 100 && s.y >= 50 && !taken.some((t) => overlaps(s, t)),
  );
  return { x: (free ?? middle).x, y: (free ?? middle).y };
}

function middleOf(draft: Draft, { a, b }: PlannedLine): Point | undefined {
  const region = regionAt(draft, a);
  const from = draft.positions[a];
  const to = draft.positions[b];
  if (!from || !to) return from;
  if (region !== regionAt(draft, b)) return from;
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}

export function insertNewStop(draft: Draft, id: string, name: string): Draft {
  const line = draft.lines.find((l) => lineId(l.a, l.b) === id);
  if (!line) return draft;
  const region = regionAt(draft, line.a);
  const next = addStation(draft, name, region?.hub ?? null);
  const station = next.stations.at(-1)!.id;
  const middle = middleOf(draft, line);
  const near = region?.stations ?? Object.keys(draft.positions);
  const placed = middle
    ? placeStation(next, station, freeSpot(draft, near, middle))
    : next;
  return insertStop(placed, id, station);
}
