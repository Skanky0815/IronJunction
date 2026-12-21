import { line } from '../../simulation/geometry';
import {
  TURNOUT_ANGLE,
  TURNOUT_RADIUS,
  bend,
  curveEnd,
  sCurve,
  trace,
} from './curves';
import { MAIN, UNDERPASS_ANGLE, X, Y } from './layout';
import type { EdgePlan } from '../../simulation/network-kit';
import type { Pose, Step } from './curves';
import type { Cubic, Point } from '../../shared/types';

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

const x2b = p(X.x1a - 20, Y.p2);
const x2a = p(x2b.x - MAIN, Y.p1);
const w12 = sCurve(p(X.w2, Y.p1), true, Y.p2 - Y.p1);
const forkWest = p(X.westThroat, Y.g1);
const harbourFork = p(forkWest.x - X.westFork, Y.g1);
const westNorth = p(X.westThroat, Y.g5);
const diveRadius = 500;
const exitWest = chain(pose(westNorth.x, westNorth.y, W), [
  run(westNorth.x - X.westDive),
  to(Y.north, UNDERPASS_ANGLE, diveRadius),
  ...approach(Y.north, Y.p1, 750, X.westMerge),
]);
const entryWest = chain(
  pose(harbourFork.x, Y.g1, W),
  approach(Y.g1, Y.p2, 1600, X.westMerge),
);
const inboundWest = entryWest.segments
  .slice()
  .reverse()
  .map(([a, b, c, d]): Cubic => [d, c, b, a]);

const crossingOffset =
  diveRadius * Math.tan(UNDERPASS_ANGLE / 2) +
  (Y.g5 - (Y.p1 + Y.p2) / 2) / Math.tan(UNDERPASS_ANGLE);
export const WEST_CROSSING_X = X.westDive - crossingOffset;
export const EAST_CROSSING_X = X.eastDive + crossingOffset;

function approach(
  from: number,
  target: number,
  radius: number,
  merge = X.eastMerge,
): Part[] {
  const direction = Math.sign(merge);
  const turn = direction * Math.sign(target - from) * TURNOUT_ANGLE;
  const radii = radius + TURNOUT_RADIUS;
  const rise = radii * (1 - Math.cos(turn));
  const tangent = (Math.abs(target - from) - rise) / Math.sin(TURNOUT_ANGLE);
  const reach = radii * Math.sin(TURNOUT_ANGLE) + tangent * Math.cos(turn);
  return [
    (start) => [['line', direction * (merge - start.point.x) - reach]],
    () => [
      ['arc', turn, radius],
      ['line', tangent],
      ['arc', -turn, TURNOUT_RADIUS],
    ],
  ];
}

const forkEast = p(X.eastFork, Y.g1);
const branchDescent = p(X.branchDescent, Y.p2);
const dive = trace(pose(X.eastFork, Y.g5), [
  ['line', X.eastDive - X.eastFork],
  ['arc', -UNDERPASS_ANGLE, diveRadius],
  ['line', 18],
]);
const branchMerge = dive.end.point;
const shoulder = p(830, 28);
const approachBranch: Cubic[] = [
  [
    branchDescent,
    p(branchDescent.x + 46, Y.p2),
    p(shoulder.x - 70, shoulder.y - 6.3),
    shoulder,
  ],
  [
    shoulder,
    p(shoulder.x + 70, shoulder.y + 6.3),
    p(branchMerge.x - 85, branchMerge.y + 85 * Math.tan(UNDERPASS_ANGLE)),
    branchMerge,
  ],
];
const subway = trace(dive.end, [
  ['line', (branchMerge.y - Y.p1 + 1) / Math.sin(UNDERPASS_ANGLE)],
]);
const branchToe = subway.end.point;
const rightTurn = trace(subway.end, [
  ['arc', TURNOUT_ANGLE, TURNOUT_RADIUS],
  ['arc', UNDERPASS_ANGLE - TURNOUT_ANGLE, 670],
]);
const entryEast = chain(
  rightTurn.end,
  approach(rightTurn.end.point.y, Y.p1, 750),
);
const exitEast = chain(pose(X.eastFork, Y.g1), approach(Y.g1, Y.p2, 1600));
const w3 = curveEnd(w12);
const x4a = p(entryEast.end.x + X.crossoverGap, Y.p2);
const x4 = sCurve(x4a, true, Y.p1 - Y.p2);
const x4b = curveEnd(x4);
const westEnd = exitWest.end.x - X.lineLength;
const eastEnd = x4b.x + X.lineLength;

export const NORTH_RADIUS = 1100;
const straightRun = 40;
const exitRadius =
  (branchToe.y - Y.branch - straightRun * Math.sin(UNDERPASS_ANGLE)) /
  (1 - Math.cos(UNDERPASS_ANGLE));
const branchEast = chain(subway.end, [
  run(straightRun),
  () => [['arc', UNDERPASS_ANGLE, exitRadius]],
  (a) => [['line', X.northBend - a.point.x]],
  () => [['arc', -Math.PI / 2, NORTH_RADIUS]],
]);
export const JUNCTION_NODES: Record<string, Point> = {
  p1w: p(westEnd, Y.p1),
  p2w: p(westEnd, Y.p2),
  j1: exitWest.end,
  wg: entryWest.end,
  x2a,
  x2b,
  x1a: p(X.x1a, Y.p2),
  gf: forkWest,
  gfw: westNorth,
  gh: harbourFork,
  gf2: forkEast,
  gfe: p(X.eastFork, Y.g5),
  je: p(entryEast.end.x, Y.p2),
  ju: entryEast.end,
  x4a,
  x4b,
  w3,
  branchDescent,
  branchMerge,
  branchToe,
  p5e: branchEast.end,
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
  edge('p1wk', 'Westkopf · Gleis P1', 'j1', 'x2a', 60),
  edge('p1wm', 'Westkopf · P1 zwischen Gleiswechseln', 'x2a', 'x1b', 60),
  edge('p2w', 'Strecke · Großstadt (Gleis P2)', 'wg', 'p2w', 100),
  edge('p2wk', 'Westkopf · Gleis P2', 'wg', 'x2b', 60),
  edge('p2wm', 'Westkopf · P2 zwischen Gleiswechseln', 'x2b', 'x1a', 60),
  edge(
    'x2',
    'Gleiswechsel West · P1–P2',
    'x2a',
    'x2b',
    40,
    sCurve(x2a, true, Y.p2 - Y.p1),
  ),
  edge('gw', 'Gütereinfahrt West', 'wg', 'gh', 40, inboundWest),
  edge('gx1', 'Güterbahnhof · Westeinfahrt', 'gf', 'gh', 30),
  edge(
    'gx',
    'Güterunterführung · Ausfahrt West',
    'gfw',
    'j1',
    40,
    exitWest.segments,
  ),
];

const eastEdges = (): EdgePlan[] => [
  edge('p1o2', 'Ostkopf · Gleis P1 Ost', 'w2', 'ju', 60),
  edge('p1o3', 'Ostkopf · Gleis P1 Güterabzweig', 'ju', 'x4b', 60),
  edge('p2o2', 'Ostkopf · Gleis P2 Ost', 'w3', 'branchDescent', 60),
  edge('p2o4', 'Ostkopf · Hauptgleis P2', 'branchDescent', 'je', 60),
  edge('p2o3', 'Ostkopf · Gleis P2 Güterausfahrt', 'je', 'x4a', 60),
  edge('x4', 'Gleiswechsel Ost · P2–P1', 'x4a', 'x4b', 40, x4),
  edge('p1e', 'Strecke · Rosenburg (Gleis P1)', 'x4b', 'p1e', 100),
  edge('p2e', 'Strecke · Rosenburg (Gleis P2)', 'x4a', 'p2e', 100),
  edge('ga', 'Güterrampe Ost', 'gf2', 'je', 40, exitEast.segments),
  edge(
    'gu',
    'Güterbahnhof · Einfahrt Ost',
    'gfe',
    'branchMerge',
    40,
    dive.segments,
  ),
  edge(
    'p5',
    'Falkenried · Rampe von P2',
    'branchDescent',
    'branchMerge',
    40,
    approachBranch,
  ),
  ...branchEdges(),
];
const branchEdges = (): EdgePlan[] => [
  edge(
    'p5m',
    'Güterunterführung · Abzweig Ost',
    'branchMerge',
    'branchToe',
    40,
    subway.segments,
  ),
  edge('p5link', 'Gütereinfahrt · Anschluss P1', 'branchToe', 'ju', 40, [
    ...rightTurn.segments,
    ...entryEast.segments,
  ]),
  edge(
    'p5e',
    'Nebenstrecke · Falkenried',
    'branchToe',
    'p5e',
    60,
    branchEast.segments,
  ),
];

export const junctionEdges = () => [...westEdges(), ...eastEdges()];
export const UNDERPASSES = ['gx', 'p5m'];
