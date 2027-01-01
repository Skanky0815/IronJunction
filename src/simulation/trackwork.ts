import { networkLevel } from '../levels/catalog';
import type {
  Network,
  Point,
  Switch,
  TrackCrossing,
  TrackEdge,
  TrackGeometry,
  TurnoutLayout,
} from '../shared/types';
import { sample } from './geometry';
import {
  FOULING_SEPARATION,
  SWITCH_MARGIN,
  TRACK_GAUGE,
  cross,
  intersection,
  outward,
  sub,
} from './trackwork-primitives';
import { findCrossingsIn } from './trackwork-crossings';
import { pathOutward, pathReach } from './trackwork-paths';

export {
  FOULING_SEPARATION,
  SWITCH_MARGIN,
  TRACK_GAUGE,
  intersection,
  outward,
} from './trackwork-primitives';

type RailPoint = { d: number; p: Point };
type TurnoutScan = {
  frog: TurnoutLayout['frog'] | null;
  frogDistances: [number, number];
  clear: number;
};

function symmetricSide(n: Network, sw: Switch) {
  const [a, b] = sw.branches.map((id) => n.edges[id]);
  const start = outward(a, sw.nodeId, 0);
  const axis = { x: Math.cos(start.angle), y: Math.sin(start.angle) };
  const offset = (edge: TrackEdge) =>
    cross(axis, sub(outward(edge, sw.nodeId, 10), start));
  const first = offset(a);
  if (Math.abs(first) <= 0.01 || Math.abs(first + offset(b)) >= 0.001)
    return null;
  return first < 0 ? 'left' : 'right';
}

export function isSymmetricTurnout(n: Network, sw: Switch) {
  return symmetricSide(n, sw) !== null;
}

export function symmetricBranch(n: Network, sw: Switch) {
  const first = symmetricSide(n, sw);
  if (!first || sw.active === sw.branches[0]) return first;
  return first === 'left' ? 'right' : 'left';
}

function turnoutSide(normal: TrackEdge, diverging: TrackEdge, nodeId: string) {
  const tangent = outward(normal, nodeId, 0).angle;
  const delta = sub(
    outward(diverging, nodeId, 10),
    outward(normal, nodeId, 10),
  );
  return cross({ x: Math.cos(tangent), y: Math.sin(tangent) }, delta) >= 0
    ? (1 as const)
    : (-1 as const);
}

type Leg = { n: Network; edge: TrackEdge; nodeId: string };

const along = (leg: Leg, d: number, offset = 0) =>
  pathOutward(leg.n, leg.edge, leg.nodeId, d, offset);

function divergingRail(diverging: Leg, side: 1 | -1, limit: number) {
  const points: RailPoint[] = [];
  for (let d = 0; d <= limit; d += 0.5)
    points.push({ d, p: along(diverging, d, (-side * TRACK_GAUGE) / 2) });
  return points;
}

function locateFrog(
  scan: TurnoutScan,
  [lastA, a]: [Point, Point],
  rail: RailPoint[],
  d: number,
) {
  for (let j = 1; j < rail.length; j++) {
    const hit = intersection(lastA, a, rail[j - 1].p, rail[j].p);
    if (hit) {
      scan.frog = hit.point;
      scan.frogDistances = [d - 0.5 + hit.t * 0.5, rail[j - 1].d + hit.u * 0.5];
      return;
    }
  }
}

function scanTurnout(normal: Leg, diverging: Leg, side: 1 | -1): TurnoutScan {
  const limit = Math.min(
    pathReach(normal.n, normal.edge, normal.nodeId, 100),
    pathReach(diverging.n, diverging.edge, diverging.nodeId, 100),
  );
  const scan: TurnoutScan = { frog: null, frogDistances: [0, 0], clear: 0 };
  const rail = divergingRail(diverging, side, limit);
  let lastA: Point = along(normal, 0, (side * TRACK_GAUGE) / 2);
  for (let d = 0.5; d <= limit; d += 0.5) {
    const a = along(normal, d, (side * TRACK_GAUGE) / 2);
    if (!scan.frog) locateFrog(scan, [lastA, a], rail, d);
    const p = along(normal, d),
      q = along(diverging, d);
    if (!scan.clear && Math.hypot(p.x - q.x, p.y - q.y) >= FOULING_SEPARATION)
      scan.clear = d;
    lastA = a;
  }
  return scan;
}

function turnoutLayout(n: Network, sw: Switch): TurnoutLayout {
  const normal = n.edges[sw.branches[0]],
    diverging = n.edges[sw.branches[1]];
  const side = turnoutSide(normal, diverging, sw.nodeId);
  const { frog, frogDistances, clear } = scanTurnout(
    { n, edge: normal, nodeId: sw.nodeId },
    { n, edge: diverging, nodeId: sw.nodeId },
    side,
  );
  if (!frog || !clear)
    throw Error(`Weichengeometrie ${sw.id}: Herzstück/Freimeldepunkt fehlt.`);
  return {
    switchId: sw.id,
    tongueLength: 8,
    frog,
    frogDistances,
    side,
    fouling: clear,
    clearance: {
      [sw.stem]: SWITCH_MARGIN,
      [normal.id]: Math.min(normal.geometry.length, clear + SWITCH_MARGIN),
      [diverging.id]: Math.min(
        diverging.geometry.length,
        clear + SWITCH_MARGIN,
      ),
    },
  };
}

export function buildTurnouts(n: Network): TurnoutLayout[] {
  return n.switches.map((sw) => turnoutLayout(n, sw));
}

export function clearanceMarker(n: Network, switchId: string) {
  const sw = n.switches.find((sw) => sw.id === switchId)!;
  const layout = n.turnouts.find((t) => t.switchId === switchId)!;
  const a = pathOutward(n, n.edges[sw.branches[0]], sw.nodeId, layout.fouling);
  const b = pathOutward(n, n.edges[sw.branches[1]], sw.nodeId, layout.fouling);
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}

export function findCrossings(n: Network): TrackCrossing[] {
  return findCrossingsIn(Object.values(n.edges));
}

function edgeIssues(n: Network, e: TrackEdge, tight: string[]): string[] {
  const issues: string[] = [];
  const g = e.geometry,
    a = sample(g, 0),
    b = sample(g, g.length),
    p = n.nodes[e.from].point,
    q = n.nodes[e.to].point;
  if (
    Math.hypot(a.x - p.x, a.y - p.y) > 0.001 ||
    Math.hypot(b.x - q.x, b.y - q.y) > 0.001
  )
    issues.push(`${e.id}: Geometrie passt nicht zur Topologie`);
  const minimum = tight.includes(e.id) ? 100 : 190;
  if (g.minRadius !== null && g.minRadius < minimum - 0.5)
    issues.push(`${e.id}: Radius ${g.minRadius.toFixed(1)} m < ${minimum} m`);
  for (let i = tangentJumpCount(g); i > 0; i--)
    issues.push(`${e.id}: Tangentensprung`);
  return issues;
}

function tangentJumpCount(g: TrackGeometry) {
  let count = 0;
  for (let i = 1; i < g.segments.length; i++) {
    const prev = g.segments[i - 1],
      next = g.segments[i];
    const u = sub(prev[3], prev[2]),
      v = sub(next[1], next[0]);
    if (Math.abs(Math.atan2(cross(u, v), u.x * v.x + u.y * v.y)) > 1e-5)
      count++;
  }
  return count;
}

function switchIssues(n: Network, sw: Switch): string[] {
  const stem = outward(n.edges[sw.stem], sw.nodeId, 0).angle + Math.PI;
  return sw.branches
    .filter((id) => {
      const angle = outward(n.edges[id], sw.nodeId, 0).angle;
      return (
        Math.abs(Math.atan2(Math.sin(angle - stem), Math.cos(angle - stem))) >
        1e-5
      );
    })
    .map(() => `${sw.id}: Tangentensprung am Abzweig`);
}

export function geometryIssues(
  n: Network,
  tight: string[] = networkLevel(n)?.layout.tight ?? [],
): string[] {
  return [
    ...Object.values(n.edges).flatMap((e) => edgeIssues(n, e, tight)),
    ...n.switches.flatMap((sw) => switchIssues(n, sw)),
  ];
}
