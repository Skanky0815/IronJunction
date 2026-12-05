import type {
  Network,
  Point,
  Switch,
  TrackCrossing,
} from '../../../shared/types';
import { offsetSample } from '../../../simulation/geometry';
import { networkMemo } from '../track3d/track3d-network-memo';
import { slipModel } from './slip-profiles';
import type { JunctionModel } from './slip-profiles';
import { SLIP } from './slip-routes';
import type { RouteId } from './slip-routes';

type Model = JunctionModel;
export type MapSlip = {
  id: string;
  crossing: TrackCrossing;
  s1: Switch;
  s2: Switch;
  center: Point;
  a: Point;
  normal: Point;
  mirror: 1 | -1;
  model: Model;
};

let shared: Model | null = null;
const ekwModel = () => (shared ??= slipModel('ekw'));

const unit = (p: Point) => {
  const l = Math.hypot(p.x, p.y) || 1;
  return { x: p.x / l, y: p.y / l };
};

function build(n: Network, c: TrackCrossing): MapSlip[] {
  const slip = c.slip ? n.edges[c.slip] : null;
  const at = (node?: string) => n.switches.find((sw) => sw.nodeId === node);
  const s1 = at(slip?.from),
    s2 = at(slip?.to);
  if (!slip || !s1 || !s2) return [];
  const p1 = n.nodes[s1.nodeId].point,
    p2 = n.nodes[s2.nodeId].point,
    a = unit({ x: c.point.x - p1.x, y: c.point.y - p1.y }),
    b = unit({ x: p2.x - c.point.x, y: p2.y - c.point.y });
  return [
    {
      id: c.id,
      crossing: c,
      s1,
      s2,
      center: c.point,
      a,
      normal: { x: -a.y, y: a.x },
      mirror: a.x * b.y - a.y * b.x < 0 ? -1 : 1,
      model: ekwModel(),
    },
  ];
}

export const mapSlips = networkMemo((n: Network) =>
  n.crossings.flatMap((c) => build(n, c)),
);

export const slipSwitchIds = (n: Network) =>
  new Set(mapSlips(n).flatMap((m) => [m.s1.id, m.s2.id]));

export const slipOfSwitch = (n: Network, switchId: string) =>
  mapSlips(n).find((m) => m.s1.id === switchId || m.s2.id === switchId);

export function slipToWorld(m: MapSlip, p: Point): Point {
  return {
    x: m.center.x + m.a.x * p.x + m.mirror * m.normal.x * p.y,
    y: m.center.y + m.a.y * p.x + m.mirror * m.normal.y * p.y,
  };
}

export const slipYaw = (m: MapSlip, yaw: number) =>
  Math.atan2(m.a.y, m.a.x) + m.mirror * yaw;

export function slipRoute(m: MapSlip, sw: Switch): RouteId {
  if (sw.active !== sw.branches[0]) return 'C1';
  return sw.id === m.s1.id ? 'A' : 'B';
}

function boundary(
  e: Network['edges'][string],
  m: MapSlip,
  lo: number,
  hi: number,
) {
  const inside = (d: number) => {
    const p = offsetSample(e.geometry, d, 0);
    return Math.hypot(p.x - m.center.x, p.y - m.center.y) <= SLIP.reach;
  };
  const target = inside(lo);
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inside(mid) === target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function edgeFootprint(e: Network['edges'][string], m: MapSlip) {
  const length = e.geometry.length,
    step = 0.5,
    ranges: [number, number][] = [];
  let from: number | null = null,
    last = 0;
  for (let d = 0; d <= length + 1e-9; d = Math.min(length, d + step)) {
    const p = offsetSample(e.geometry, d, 0),
      inside = Math.hypot(p.x - m.center.x, p.y - m.center.y) <= SLIP.reach;
    if (inside && from === null) from = d ? boundary(e, m, last, d) : 0;
    if (!inside && from !== null) {
      ranges.push([from, boundary(e, m, last, d)]);
      from = null;
    }
    last = d;
    if (d >= length) break;
  }
  if (from !== null) ranges.push([from, length]);
  return ranges;
}

function slipEdges(n: Network, m: MapSlip) {
  const nodes = [m.s1.nodeId, m.s2.nodeId];
  return new Set([
    ...m.crossing.members.map((x) => x.edgeId),
    ...Object.values(n.edges)
      .filter((e) => nodes.includes(e.from) || nodes.includes(e.to))
      .map((e) => e.id),
  ]);
}

export function slipFootprint(n: Network, edgeId: string): [number, number][] {
  return mapSlips(n)
    .filter((m) => slipEdges(n, m).has(edgeId))
    .flatMap((m) => edgeFootprint(n.edges[edgeId], m));
}
