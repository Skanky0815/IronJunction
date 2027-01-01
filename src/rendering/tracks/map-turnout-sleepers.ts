import { switchHeight } from '../../simulation/track-height';
import type { Network, Point, Switch } from '../../shared/types';
import { turnoutTailSleepers } from './map-turnout-tail';
import { sleeperTrackContacts } from './map-sleeper-contacts';
import {
  isSymmetricTurnout,
  outward,
  TRACK_GAUGE,
} from '../../simulation/trackwork';
import { SLEEPER } from './sleeper-model';
import { turnoutVisualExtent } from './map-track-ranges';

export type MapSleeper = {
  id: string;
  point: Point;
  yaw: number;
  low: number;
  high: number;
  seats: number[];
  sliding: boolean;
  paired: boolean;
  station: number;
  contacts: Record<string, number>;
  height?: number;
};
type RailPath = Point[];

function branchRails(n: Network, sw: Switch): RailPath[] {
  return sw.branches.flatMap((id) =>
    [-1, 1].map((side) => {
      const limit = turnoutVisualExtent(n, sw, id);
      return Array.from({ length: Math.ceil(limit / 0.25) + 1 }, (_, i) =>
        outward(
          n.edges[id],
          sw.nodeId,
          Math.min(i * 0.25, limit),
          (side * TRACK_GAUGE) / 2,
        ),
      );
    }),
  );
}

function seatAt(path: RailPath, p: Point, angle: number) {
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const da = (a.x - p.x) * ux + (a.y - p.y) * uy;
    const db = (b.x - p.x) * ux + (b.y - p.y) * uy;
    if (da <= 0 && db >= 0 && db - da > 1e-8) {
      const t = -da / (db - da);
      return (
        -(a.x + (b.x - a.x) * t - p.x) * uy + (a.y + (b.y - a.y) * t - p.y) * ux
      );
    }
  }
  return null;
}

function seatsAt(paths: RailPath[], p: Point, angle: number) {
  const seats = paths
    .map((path) => seatAt(path, p, angle))
    .filter((v): v is number => v !== null)
    .sort((a, b) => a - b);
  return seats.reduce<number[]>((out, y) => {
    const last = out.at(-1);
    if (last !== undefined && y - last < 0.46)
      out[out.length - 1] = (last + y) / 2;
    else out.push(y);
    return out;
  }, []);
}

function sleeperAxis(n: Network, sw: Switch, d: number, symmetric: boolean) {
  const edge = n.edges[d < 0 ? sw.stem : sw.branches[0]];
  const p = outward(edge, sw.nodeId, Math.abs(d));
  if (!symmetric || d < 0) return { p, yaw: p.angle + (d < 0 ? Math.PI : 0) };
  const b = outward(n.edges[sw.branches[1]], sw.nodeId, d);
  return {
    p: { x: (p.x + b.x) / 2, y: (p.y + b.y) / 2 },
    yaw: outward(edge, sw.nodeId, 0).angle,
  };
}

function station(
  n: Network,
  sw: Switch,
  paths: RailPath[],
  d: number,
  paired: boolean,
  symmetric: boolean,
): MapSleeper {
  const { p, yaw } = sleeperAxis(n, sw, d, symmetric);
  const seats =
    d < 0 ? [-TRACK_GAUGE / 2, TRACK_GAUGE / 2] : seatsAt(paths, p, yaw);
  if (seats.length < 2)
    seats.splice(0, seats.length, -TRACK_GAUGE / 2, TRACK_GAUGE / 2);
  const margin = (SLEEPER.length - TRACK_GAUGE) / 2;
  return {
    id: `${sw.id}:${d.toFixed(3)}`,
    point: p,
    yaw,
    seats,
    low: Math.min(-SLEEPER.length / 2, Math.min(...seats) - margin),
    high: Math.max(SLEEPER.length / 2, Math.max(...seats) + margin),
    sliding: d >= 0 && d <= 8,
    paired,
    station: d,
    contacts: sleeperTrackContacts(n, sw, d, p, yaw),
  };
}

export function mapTurnoutSleepers(n: Network, sw: Switch): MapSleeper[] {
  const high = turnoutVisualExtent(n, sw, sw.branches[0]);
  const low = -turnoutVisualExtent(n, sw, sw.stem);
  const layout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const endIndex = Math.floor(high / SLEEPER.spacing) - 2;
  const pairs = [
    -3,
    14,
    Math.round((layout.frogDistances[0] + 1.3) / SLEEPER.spacing),
    endIndex,
  ];
  const symmetric = isSymmetricTurnout(n, sw);
  const paths = branchRails(n, sw),
    result: MapSleeper[] = [];
  for (
    let index = Math.ceil((low + 0.15) / SLEEPER.spacing);
    index <= endIndex;
    index++
  ) {
    const d = index === 3 ? 2.28 : index * SLEEPER.spacing;
    const paired = pairs.includes(index),
      delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
    for (const shift of paired ? [-delta, delta] : [0])
      result.push(station(n, sw, paths, d + shift, paired, symmetric));
  }
  const height = switchHeight(n, sw);
  return [...result, ...turnoutTailSleepers(n, sw, result.at(-1)!)].map((s) =>
    height ? { ...s, height } : s,
  );
}
