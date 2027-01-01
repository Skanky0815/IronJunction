import { districtLinks } from './district-links';
import type { TownSize } from '../../shared/towns';
import { stationLevels } from '../catalog';
import type { Connection } from './rail-network';
import { defaultRegion, definitions } from '../regions';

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
  sections: number;
  kind: LineKind;
  double: boolean;
  complete: boolean;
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
    sections: segment.sections,
    kind: MAIN_LINES.has(id) ? 'main' : 'branch',
    double: runsDouble(a, b) || runsDouble(b, a),
    complete: connects(a, b) && connects(b, a),
  };
  return line;
}

export const GRAPH_STATIONS: readonly GraphStation[] = definitions.flatMap(
  (r) =>
    Object.entries(r.places).map(([id, { name, at, size }]) => ({
      id,
      name,
      role: levelOf(id)?.menu.title.split(' · ')[1],
      at,
      size,
    })),
);

const mapped = new Set(GRAPH_STATIONS.map(({ id }) => id));
const declared = stationLevels
  .filter((level) => mapped.has(level.id))
  .flatMap((level) =>
    level.links.connections
      .filter((c) => mapped.has(c.neighbour))
      .map((c) => graphLine(level.id, c)),
  );

export const STATION_LINES: readonly GraphLine[] = [
  ...new Map(declared.map((l) => [l.id, l])).values(),
];

export const NETWORK_PLACE = defaultRegion().at;

export function legMeters(from: string, to: string) {
  const key = lineId(from, to);
  const external = districtLinks.find((d) => lineId(d.id, d.via) === key);
  return (
    external?.meters ??
    STATION_LINES.find((l) => l.id === key && l.complete)!.meters
  );
}
