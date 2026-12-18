import { line } from '../simulation/geometry';
import { TURNOUT_RADIUS, curveEnd, sCurve, trace } from './westhafen-curves';
import { JUNCTION_NODES } from './westhafen-junctions';
import { ladder } from './westhafen-ladder';
import type { EdgePlan } from '../simulation/level-kit';
import type { LadderSwitch } from './westhafen-ladder';
import type { Cubic, Point, Quay } from '../shared/types';

export const HARBOUR_RADIUS = 140;
const HARBOUR_ANGLE = Math.atan(1 / 7);
const SPEED = 15;
const SOUTH = Math.PI / 2;
const p = (x: number, y: number): Point => ({ x, y });

const LANE = { k1: 8, z1: 13, f1: 18, f2: 33, l1: 45, q1: 49.5 };
const END = 600;
const PULL = 220;
const HOOK = 10;
const CROSS = { k: 350, f: 375 };

export const DEPOT_FORK_ANGLE = 0.26;
const fork = trace({ point: JUNCTION_NODES.gh, heading: Math.PI }, [
  ['arc', -DEPOT_FORK_ANGLE, TURNOUT_RADIUS],
]);
export const DEPOT_FORK = fork.end;
const approach = trace(fork.end, [
  ['arc', -(SOUTH - DEPOT_FORK_ANGLE), TURNOUT_RADIUS],
  ['line', HOOK],
]);
const origin = approach.end.point;

const toWorld = (q: Point): Point => ({ x: origin.x - q.y, y: origin.y + q.x });
const cubic = (c: Cubic): Cubic => c.map(toWorld) as Cubic;

const harbour = ladder({
  prefix: 'hl',
  name: 'Hafen · Weichenstraße',
  speed: SPEED,
  radius: HARBOUR_RADIUS,
  startNode: 'hh',
  start: { point: p(0, 0), heading: 0 },
  lead: [['arc', HARBOUR_ANGLE, HARBOUR_RADIUS]],
  trackHeading: 0,
  tracks: (Object.keys(LANE) as (keyof typeof LANE)[]).map((id) => ({
    y: LANE[id],
    node: `${id}w`,
  })),
});

const coalFork = trace({ point: harbour.nodes.hln4, heading: HARBOUR_ANGLE }, [
  ['line', -35],
]).end;
const quayStart = harbour.nodes.q1w.x + 30;
const coalRadius =
  (quayStart - 60 - coalFork.point.x) / (1 - Math.sin(HARBOUR_ANGLE));
const splitAngle = 0.29;
const coalLead = trace(coalFork, [
  ['arc', SOUTH - HARBOUR_ANGLE - splitAngle, coalRadius],
]);
const inner = trace(coalLead.end, [['arc', splitAngle, coalRadius]]);
const outer = trace(coalLead.end, [
  ['line', 6 / Math.sin(splitAngle)],
  ['arc', splitAngle, coalRadius],
]);
const coalStop = LANE.q1 + 4.5 + 255;

const crossK = sCurve(p(CROSS.k, LANE.z1), true, LANE.k1 - LANE.z1);
const crossF = sCurve(p(CROSS.f, LANE.z1), true, LANE.f1 - LANE.z1);

const LOCAL: Record<string, Point> = {
  kw: coalFork.point,
  ks3: coalLead.end.point,
  k2w: inner.end.point,
  k2e: p(inner.end.point.x, coalStop),
  k3w: outer.end.point,
  k3e: p(outer.end.point.x, coalStop),
  hh: p(0, 0),
  hae: p(PULL, 0),
  zk: p(CROSS.k, LANE.z1),
  kz: curveEnd(crossK),
  zf: p(CROSS.f, LANE.z1),
  fz: curveEnd(crossF),
  ...Object.fromEntries(
    Object.entries(LANE).map(([id, lane]) => [`${id}e`, p(END, lane)]),
  ),
  ...harbour.nodes,
};

export const HARBOUR_NODES: Record<string, Point> = {
  bwg: fork.end.point,
  ...Object.fromEntries(
    Object.entries(LOCAL).map(([id, q]) => [id, toWorld(q)]),
  ),
};

function edge(
  id: string,
  name: string,
  from: string,
  to: string,
  segments?: Cubic[],
): EdgePlan {
  return {
    id,
    name,
    from,
    to,
    speed: SPEED,
    segments: segments
      ? segments.map(cubic)
      : [line(HARBOUR_NODES[from], HARBOUR_NODES[to])],
  };
}

export const HARBOUR_QUAY: Quay = {
  start: toWorld(p(quayStart, LANE.q1 + 4.5)),
  length: END - quayStart,
  angle: SOUTH,
  cranes: [0.2, 0.5, 0.8].map((t) => (END - quayStart) * t),
};

const accessEdges = (): EdgePlan[] => [
  {
    id: 'hz',
    name: 'Hafenzufahrt · Bw-Abzweig',
    from: 'gh',
    to: 'bwg',
    speed: SPEED,
    segments: fork.segments,
  },
  {
    id: 'hz2',
    name: 'Hafenzufahrt',
    from: 'bwg',
    to: 'hh',
    speed: SPEED,
    segments: approach.segments,
  },
  edge('ha', 'Ausziehgleis Hafen', 'hh', 'hae'),
];

export const harbourEdges = (): EdgePlan[] => [
  ...accessEdges(),
  edge('k1a', 'K1 · Fischschuppen', 'k1w', 'kz'),
  edge('k1', 'K1 · Fischschuppen', 'kz', 'k1e'),
  edge('z1a', 'Z1 · Zwischengleis', 'z1w', 'zk'),
  edge('z1', 'Z1 · Zwischengleis', 'zk', 'zf'),
  edge('z1b', 'Z1 · Zwischengleis', 'zf', 'z1e'),
  edge('zk1', 'Z1 · Verbindung K1', 'zk', 'kz', crossK),
  edge('zf1', 'Z1 · Verbindung F1', 'zf', 'fz', crossF),
  edge('f1a', 'F1 · Holzlager', 'f1w', 'fz'),
  edge('f1', 'F1 · Holzlager', 'fz', 'f1e'),
  edge('f2', 'F2 · Lebensmittelschuppen', 'f2w', 'f2e'),
  edge('l1', 'L1 · Frachtkai', 'l1w', 'l1e'),
  edge('q1', 'Q1 · Kaigleis', 'q1w', 'q1e'),
  edge('k2a', 'K2 · Zufahrt Kohleverladung', 'kw', 'ks3', coalLead.segments),
  edge('k2b', 'K2 · Innenbogen', 'ks3', 'k2w', inner.segments),
  edge('k3a', 'K3 · Außenbogen', 'ks3', 'k3w', outer.segments),
  edge('k3', 'K3 · Kohleverladung', 'k3w', 'k3e'),
  edge('k2', 'K2 · Kohleverladung', 'k2w', 'k2e'),
  ...harbour.edges.flatMap((e) =>
    e.id === 'hld4'
      ? [edge(e.id, e.name, e.from, 'kw'), edge('hld4b', e.name, 'kw', e.to)]
      : [{ ...e, segments: e.segments.map(cubic) }],
  ),
];

export const HARBOUR_SWITCHES: LadderSwitch[] = [
  ['bwg', 'hz', 'hz2', 'bwz'],
  ['hh', 'hz2', 'ha', harbour.firstEdge],
  ['zk', 'z1a', 'z1', 'zk1'],
  ['kz', 'k1', 'k1a', 'zk1'],
  ['zf', 'z1', 'z1b', 'zf1'],
  ['fz', 'f1', 'f1a', 'zf1'],
  ...harbour.switches.map(([node, stem, a, b]): LadderSwitch => [
    node,
    stem === 'hld4' ? 'hld4b' : stem,
    a,
    b,
  ]),
  ['kw', 'hld4', 'hld4b', 'k2a'],
  ['ks3', 'k2a', 'k3a', 'k2b'],
];

export const HARBOUR_TIGHT_EDGES = [
  ...harbour.edges.map((e) => e.id),
  'k2a',
  'k2b',
  'k3a',
];
