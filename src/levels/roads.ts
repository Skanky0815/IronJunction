import type { Network, Point } from '../shared/types';

export type RoadPath = { points: Point[]; width: number };
type Ramps = { before: number; after: number };
export type CrossingPlan = { segment: number } & (
  | { tracks: [string]; paving?: Ramps }
  | { tracks: [string, string]; paving: Ramps }
);
export type Road = RoadPath & {
  crossings?: CrossingPlan[];
  modelled?: boolean;
};
export type RoadPlan = {
  routes: Road[];
  drives?: Point[];
  apron?: Point[];
  footpaths?: boolean;
};
export type Roads = (n: Network) => RoadPlan;

export function straightRoad(line: number[], width: number): Road {
  return {
    width,
    points: Array.from({ length: line.length / 2 }, (_, i) => ({
      x: line[2 * i],
      y: line[2 * i + 1],
    })),
  };
}

export function pavedLane(coords: number[]): Road {
  const [x, y, a, b, c, d, e, f] = coords;
  const center = (x: number, y: number, a: number, b: number) => ({
    x: (x + a) / 2,
    y: (y + b) / 2,
  });
  const wide = Math.hypot(a - x, b - y) > Math.hypot(e - x, f - y);
  return {
    modelled: true,
    width: wide ? Math.hypot(e - x, f - y) : Math.hypot(a - x, b - y),
    points: wide
      ? [center(x, y, e, f), center(a, b, c, d)]
      : [center(x, y, a, b), center(e, f, c, d)],
  };
}
