import type { TownSize } from '../../shared/towns';
import { stationLevels } from '../catalog';
import { NEIGHBOURS, type Connection, type NeighbourId } from './rail-network';

export type LineKind = 'main' | 'branch';
export type GraphStation = {
  id: string;
  name: string;
  size: TownSize;
  at: readonly [x: number, y: number];
  role?: string;
};
export type GraphLine = {
  id: string;
  a: string;
  b: string;
  meters: number;
  kind: LineKind;
  double: boolean;
  complete: boolean;
};
type Place = Pick<GraphStation, 'size' | 'at'>;

const PLACES: Record<NeighbourId, Place> = {
  grossstadt: { size: 'grossstadt', at: [110, 80] },
  eichenfeld: { size: 'dorf', at: [640, 80] },
  westhafen: { size: 'kreisstadt', at: [110, 330] },
  rosenburg: { size: 'stadt', at: [640, 330] },
  oststadt: { size: 'kreisstadt', at: [960, 330] },
  falkenried: { size: 'stadt', at: [110, 640] },
  lindenau: { size: 'stadt', at: [640, 640] },
  kleinwalde: { size: 'dorf', at: [960, 640] },
};
const MAIN_LINES = new Set([
  'grossstadt~westhafen',
  'rosenburg~westhafen',
  'oststadt~rosenburg',
  'eichenfeld~rosenburg',
  'eichenfeld~westhafen',
]);

export function lineId(a: string, b: string) {
  return a < b ? `${a}~${b}` : `${b}~${a}`;
}

function levelOf(id: string) {
  return stationLevels.find((l) => l.id === id);
}

function connects(from: string, to: string) {
  const level = levelOf(from);
  return (
    !level || level.links.connections.some(({ neighbour }) => neighbour === to)
  );
}

function runsDouble(from: string, to: string) {
  return !!levelOf(from)?.links.connections.some(
    ({ neighbour, line }) => neighbour === to && line.running,
  );
}

function graphLine(from: string, { neighbour, segment }: Connection) {
  const id = lineId(from, neighbour);
  const [a, b] = id.split('~');
  const line: GraphLine = {
    id,
    a,
    b,
    meters: segment.meters,
    kind: MAIN_LINES.has(id) ? 'main' : 'branch',
    double: runsDouble(a, b) || runsDouble(b, a),
    complete: connects(a, b) && connects(b, a),
  };
  return line;
}

function graphStation(id: string): GraphStation {
  return {
    id,
    name: NEIGHBOURS[id].name,
    role: levelOf(id)?.menu.title.split(' · ')[1],
    ...PLACES[id as NeighbourId],
  };
}

const declared = stationLevels.flatMap((level) =>
  level.links.connections.map((c) => graphLine(level.id, c)),
);

export const STATION_LINES: readonly GraphLine[] = [
  ...new Map(declared.map((l) => [l.id, l])).values(),
];
export const GRAPH_STATIONS: readonly GraphStation[] =
  Object.keys(NEIGHBOURS).map(graphStation);

export const NETWORK_PLACE: readonly [x: number, y: number] = [392, 120];
