import { line } from '../simulation/geometry';
import { bend, curveEnd, sCurve, trace } from './westhafen-curves';
import { RAMP_ANGLE, UNDERPASS_ANGLE, X, Y } from './westhafen-layout';
import type { EdgePlan } from './kit';
import type { Pose, Step } from './westhafen-curves';
import type { Cubic, Point } from '../shared/types';

type Part = (pose: Pose) => Step[];

const p = (x: number, y: number): Point => ({ x, y });
const pose = (x: number, y: number, heading = 0): Pose => ({
  point: p(x, y),
  heading,
});
const run =
  (length: number): Part =>
  () => [['line', length]];
const to =
  (y: number, angle?: number, radius?: number): Part =>
  (from) =>
    bend(from, y - from.point.y, angle, radius);

export function chain(start: Pose, parts: Part[]) {
  const poses = [start];
  const segments: Cubic[] = [];
  for (const part of parts) {
    const piece = trace(poses.at(-1)!, part(poses.at(-1)!));
    segments.push(...piece.segments);
    poses.push(piece.end);
  }
  return { segments, poses, end: poses.at(-1)!.point };
}

const W = Math.PI;

const w12 = sCurve(p(X.w2, Y.p1), true, Y.p2 - Y.p1);
const entryWest = chain(pose(X.wg, Y.p2), [to(Y.g1, RAMP_ANGLE)]);
const forkWest = entryWest.end;
const harbourFork = p(forkWest.x - X.westFork, Y.g1);
const exitWest = chain(pose(harbourFork.x, Y.g1, W), [
  run(X.westDive),
  to(Y.north, UNDERPASS_ANGLE),
  run(X.underpassRun),
  to(Y.p1),
]);

const forkEast = p(X.eastFork, Y.g1);
const exitEast = chain(pose(X.eastFork, Y.g1), [to(Y.p2, RAMP_ANGLE)]);
const entryEast = chain(pose(X.eastFork, Y.g1), [
  run(X.eastDive - X.eastFork),
  to(Y.north, UNDERPASS_ANGLE),
  run(X.underpassRun),
  to(Y.p1),
]);
const w3 = curveEnd(w12);
const x4a = p(entryEast.end.x + X.crossoverGap, Y.p2);
const x4 = sCurve(x4a, true, Y.p1 - Y.p2);
const x4b = curveEnd(x4);
const westEnd = exitWest.end.x - X.lineLength;
const eastEnd = x4b.x + X.lineLength;

export const JUNCTION_NODES: Record<string, Point> = {
  p1w: p(westEnd, Y.p1),
  p2w: p(westEnd, Y.p2),
  j1: exitWest.end,
  wg: p(X.wg, Y.p2),
  x1a: p(X.x1a, Y.p2),
  gf: forkWest,
  gh: harbourFork,
  gf2: forkEast,
  je: exitEast.end,
  ju: entryEast.end,
  x4a,
  x4b,
  w3,
  p1e: p(eastEnd, Y.p1),
  p2e: p(eastEnd, Y.p2),
};

const NODES_EXTRA: Record<string, Point> = {
  x1b: p(X.x1b, Y.p1),
  w2: p(X.w2, Y.p1),
};

function edge(
  id: string,
  name: string,
  from: string,
  to: string,
  speed: number,
  segments?: Cubic[],
): EdgePlan {
  const a = JUNCTION_NODES[from] ?? NODES_EXTRA[from],
    b = JUNCTION_NODES[to] ?? NODES_EXTRA[to];
  return { id, name, from, to, speed, segments: segments ?? [line(a, b)] };
}

export const W12_SEGMENTS = w12;

const westEdges = (): EdgePlan[] => [
  edge('p1w', 'Strecke · Großstadt (Gleis P1)', 'j1', 'p1w', 100),
  edge('p1wk', 'Westkopf · Gleis P1', 'j1', 'x1b', 60),
  edge('p2w', 'Strecke · Großstadt (Gleis P2)', 'wg', 'p2w', 100),
  edge('p2wk', 'Westkopf · Gleis P2', 'wg', 'x1a', 60),
  edge('gw', 'Gütereinfahrt West', 'wg', 'gf', 40, entryWest.segments),
  edge('gx1', 'Güterbahnhof · Westausfahrt', 'gf', 'gh', 30),
  edge(
    'gx',
    'Güterunterführung · Ausfahrt West',
    'gh',
    'j1',
    40,
    exitWest.segments,
  ),
];

const eastEdges = (): EdgePlan[] => [
  edge('p1o2', 'Ostkopf · Gleis P1 Ost', 'w2', 'ju', 60),
  edge('p1o3', 'Ostkopf · Gleis P1 Güterabzweig', 'ju', 'x4b', 60),
  edge('p2o2', 'Ostkopf · Gleis P2 Ost', 'w3', 'je', 60),
  edge('p2o3', 'Ostkopf · Gleis P2 Güterausfahrt', 'je', 'x4a', 60),
  edge('x4', 'Gleiswechsel Ost · P2–P1', 'x4a', 'x4b', 40, x4),
  edge('p1e', 'Strecke · Falkenried (Gleis P1)', 'x4b', 'p1e', 100),
  edge('p2e', 'Strecke · Falkenried (Gleis P2)', 'x4a', 'p2e', 100),
  edge('ga', 'Güterausfahrt Ost', 'gf2', 'je', 40, exitEast.segments),
  edge(
    'gu',
    'Güterunterführung · Einfahrt Ost',
    'gf2',
    'ju',
    40,
    entryEast.segments,
  ),
];

export const junctionEdges = () => [...westEdges(), ...eastEdges()];

export const UNDERPASSES = ['gx', 'gu'];
