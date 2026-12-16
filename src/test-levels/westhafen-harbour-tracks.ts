import { line } from '../simulation/geometry';
import { TURNOUT_RADIUS, curveEnd, sCurve, trace } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import { JUNCTION_NODES } from './westhafen-junctions';
import { ladder } from './westhafen-ladder';
import type { EdgePlan } from './kit';
import type { LadderSwitch } from './westhafen-ladder';
import type { Point } from '../shared/types';

export const HARBOUR_RADIUS = 140;
const HARBOUR_ANGLE = Math.atan(1 / 7);
const SPEED = 15;
const p = (x: number, y: number): Point => ({ x, y });
const SOUTH = Math.PI / 2;

export const DEPOT_FORK_ANGLE = Math.atan(1 / 7);
const fork = trace({ point: JUNCTION_NODES.gh, heading: Math.PI }, [
  ['arc', -DEPOT_FORK_ANGLE, TURNOUT_RADIUS],
]);
export const DEPOT_FORK = fork.end;
const approach = trace(fork.end, [
  ['arc', -(SOUTH - DEPOT_FORK_ANGLE), TURNOUT_RADIUS],
]);
const spine = approach.end.point.x;
const harbourHook = p(spine, Y.harbourHook);

const harbour = ladder({
  prefix: 'hl',
  name: 'Hafen · Weichenstraße',
  speed: SPEED,
  radius: HARBOUR_RADIUS,
  startNode: 'hh',
  start: { point: harbourHook, heading: SOUTH },
  lead: [['arc', -(SOUTH - HARBOUR_ANGLE), HARBOUR_RADIUS]],
  trackHeading: 0,
  tracks: [
    { y: Y.k1, node: 'k1w' },
    { y: Y.z1, node: 'z1w' },
    { y: Y.f1, node: 'f1w' },
    { y: Y.f2, node: 'f2w' },
    { y: Y.l1, node: 'l1w' },
    { y: Y.q1, node: 'q1w' },
  ],
});

const crossK = sCurve(p(X.z1k, Y.z1), true, Y.k1 - Y.z1);
const crossF = sCurve(p(X.z1f, Y.z1), true, Y.f1 - Y.z1);

export const HARBOUR_NODES: Record<string, Point> = {
  bwg: fork.end.point,
  hh: harbourHook,
  hae: p(spine, Y.pullEnd),
  zk: p(X.z1k, Y.z1),
  kz: curveEnd(crossK),
  zf: p(X.z1f, Y.z1),
  fz: curveEnd(crossF),
  k1e: p(X.harbourEnd, Y.k1),
  z1e: p(X.harbourEnd, Y.z1),
  f1e: p(X.harbourEnd, Y.f1),
  f2e: p(X.harbourEnd, Y.f2),
  l1e: p(X.harbourEnd, Y.l1),
  q1e: p(X.harbourEnd, Y.q1),
  ...harbour.nodes,
};

function edge(
  id: string,
  name: string,
  from: string,
  to: string,
  segments?: EdgePlan['segments'],
): EdgePlan {
  const a = HARBOUR_NODES[from],
    b = HARBOUR_NODES[to];
  return {
    id,
    name,
    from,
    to,
    speed: SPEED,
    segments: segments ?? [line(a, b)],
  };
}

export const harbourEdges = (): EdgePlan[] => [
  edge('hz', 'Hafenzufahrt · Bw-Abzweig', 'gh', 'bwg', fork.segments),
  edge('hz2', 'Hafenzufahrt', 'bwg', 'hh', [
    ...approach.segments,
    line(approach.end.point, harbourHook),
  ]),
  edge('ha', 'Ausziehgleis Hafen', 'hh', 'hae'),
  edge('k1a', 'K1 · Kohlenlager', 'k1w', 'kz'),
  edge('k1', 'K1 · Kohlenlager', 'kz', 'k1e'),
  edge('z1a', 'Z1 · Zwischengleis', 'z1w', 'zk'),
  edge('z1', 'Z1 · Zwischengleis', 'zk', 'zf'),
  edge('z1b', 'Z1 · Zwischengleis', 'zf', 'z1e'),
  edge('zk1', 'Z1 · Verbindung K1', 'zk', 'kz', crossK),
  edge('zf1', 'Z1 · Verbindung F1', 'zf', 'fz', crossF),
  edge('f1a', 'F1 · Fischschuppen', 'f1w', 'fz'),
  edge('f1', 'F1 · Fischschuppen', 'fz', 'f1e'),
  edge('f2', 'F2 · Lebensmittelschuppen', 'f2w', 'f2e'),
  edge('l1', 'L1 · Frachtkai', 'l1w', 'l1e'),
  edge('q1', 'Q1 · Kaigleis', 'q1w', 'q1e'),
  ...harbour.edges,
];

export const HARBOUR_SWITCHES: LadderSwitch[] = [
  ['bwg', 'hz', 'hz2', 'bwz'],
  ['hh', 'hz2', 'ha', harbour.firstEdge],
  ['zk', 'z1a', 'z1', 'zk1'],
  ['kz', 'k1', 'k1a', 'zk1'],
  ['zf', 'z1', 'z1b', 'zf1'],
  ['fz', 'f1', 'f1a', 'zf1'],
  ...harbour.switches,
];

export const HARBOUR_TIGHT_EDGES = harbour.edges.map((e) => e.id);
