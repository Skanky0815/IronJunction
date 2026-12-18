import { CLEANING_NODES, cleaningEdges } from './westhafen-cleaning';
import { line } from '../simulation/geometry';
import { levelNetwork } from '../simulation/level-kit';
import { TURNOUT_RADIUS, trace, sCurve, bend } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import { FREIGHT_NODES, freightEdges } from './westhafen-freight-tracks';
import { HARBOUR_NODES, harbourEdges } from './westhafen-harbour-tracks';
import {
  JUNCTION_NODES,
  W12_SEGMENTS,
  junctionEdges,
} from './westhafen-junctions';
import { P3_EXIT, P4_EXIT, SLIP_NODES } from './westhafen-slip';
import { depotTracks } from './westhafen-depot';
import type { EdgePlan } from '../simulation/level-kit';
import type { Cubic, Point } from '../shared/types';

const p = (x: number, y: number): Point => ({ x, y });

const depot = depotTracks();

function loopBranch(y: number) {
  const offset = Y.u1 - y;
  const angle = Math.sign(offset) * Math.atan(1 / 14);
  const rise = 3 * TURNOUT_RADIUS * (1 - Math.cos(angle));
  const tangent = (Math.abs(offset) - rise) / Math.abs(Math.sin(angle));
  return trace({ point: p(X.loopWest, y), heading: 0 }, [
    ['arc', angle, TURNOUT_RADIUS],
    ['line', tangent],
    ['arc', -angle, 2 * TURNOUT_RADIUS],
  ]);
}

const postStart = { point: p(-180, Y.p2), heading: 0 };
const postBranch = trace(postStart, bend(postStart, 12.8, Math.atan(1 / 6)));
const postBuffer = p(-27, postBranch.end.point.y);

const fromP3 = loopBranch(Y.p3);
const fromP4 = loopBranch(Y.p4);

export const NODES: Record<string, Point> = {
  postFork: postStart.point,
  postBuffer,
  x1b: p(X.x1b, Y.p1),
  w1: P3_EXIT.end.point,
  w2: p(X.w2, Y.p1),
  w4: P4_EXIT.end,
  p3k: p(0, Y.p3),
  wp3: p(X.loopWest, Y.p3),
  ep3: p(X.ep3, Y.p3),
  p4k: p(0, Y.p4),
  wp4: p(X.loopWest, Y.p4),
  ep4: p(X.ep4, Y.p4),
  ...CLEANING_NODES,
  wu1: fromP3.end.point,
  sa: p(X.sa, Y.u1),
  sb: p(X.sb, Y.u1),
  b1e: p(X.b1End, Y.u1),
  ...SLIP_NODES,
  ...JUNCTION_NODES,
  ...FREIGHT_NODES,
  ...HARBOUR_NODES,
  ...depot.nodes,
};

function edge(
  id: string,
  name: string,
  from: string,
  to: string,
  speed: number,
  segments?: Cubic[],
): EdgePlan {
  return {
    id,
    name,
    from,
    to,
    speed,
    segments: segments ?? [line(NODES[from], NODES[to])],
  };
}

function link(from: string, to: string) {
  const a = NODES[from],
    b = NODES[to];
  return sCurve(a, b.x > a.x, b.y - a.y);
}

const mainEdges = (): EdgePlan[] => [
  edge('p1', 'Gleis P1 · Bahnsteig Ia', 'x1b', 'w1', 60),
  edge('p1ok', 'Ostkopf · Gleis P1', 'w1', 'w2', 60),
  edge('p2lead', 'Westkopf · P2 zur Postweiche', 'x1a', 'postFork', 60),
  edge('p2', 'Gleis P2 · Bahnsteig Ib', 'postFork', 'w4', 60),
  {
    ...edge('post', 'Bahnpost · Paketrampe', 'postFork', 'postBuffer', 15, [
      ...postBranch.segments,
      line(postBranch.end.point, postBuffer),
    ]),
    shuntOnly: true,
  },
  edge('p2ok', 'Ostkopf · Gleis P2', 'w4', 'w3', 60),
  edge('x1', 'Gleiswechsel West · P2–P1', 'x1a', 'x1b', 40, link('x1a', 'x1b')),
  edge('w12', 'Gleiswechsel Ost · P1–P2', 'w2', 'w3', 40, W12_SEGMENTS),
];

const bayEdges = (): EdgePlan[] => [
  edge('p3k', 'Gleis P3 · Kopf', 'p3k', 'wp3', 25),
  edge('p3', 'Gleis P3 · Bahnsteig IIa', 'wp3', 'ep3', 40),
  edge('p3neck', 'P3 · Weichenspitze Ost', 'ep3', 'cleaningFork', 40),
  {
    ...edge(
      'p3clean',
      'P3 · Gerade zur Wagenreinigung',
      'cleaningFork',
      'ekRE',
      15,
    ),
    shuntOnly: true,
  },
  edge(
    'p3o',
    'Gleis P3 · Ausfahrt',
    'cleaningFork',
    'w1',
    40,
    P3_EXIT.segments,
  ),
  edge('p4k', 'Gleis P4 · Kopf', 'p4k', 'wp4', 25),
  edge('p4', 'Gleis P4 · Bahnsteig IIb', 'wp4', 'ep4', 40),
  edge('p4o', 'Gleis P4 · Ausfahrt', 'ep4', 'ekRS', 40, P4_EXIT.approach),
  edge('p4curve', 'Gleis P4 · Ausfahrbogen', 'ekRS', 'w4', 40, P4_EXIT.onward),
  {
    ...edge(
      'ksR',
      'EKW · P4 zur Wagenreinigung',
      'ekRE',
      'ekRS',
      15,
      P4_EXIT.arc.segments,
    ),
    shuntOnly: true,
  },
];

const loopEdges = (): EdgePlan[] => [
  edge('u1p3', 'U1 · Verbindung P3 West', 'wp3', 'wu1', 25, fromP3.segments),
  edge('u1p4', 'U1 · Verbindung P4 West', 'wp4', 'wu1', 25, fromP4.segments),
  edge('u1', 'U1 · Umfahrgleis', 'wu1', 'sa', 25),
  edge('u1d', 'U1 · Dreiwegeweiche', 'sa', 'sb', 25),
  edge('u1o3', 'U1 · Verbindung P3 Ost', 'sa', 'ep3', 25, link('sa', 'ep3')),
  edge('u1o4', 'U1 · Verbindung P4 Ost', 'sb', 'ep4', 25, link('sb', 'ep4')),
  edge('b1', 'B1 · Lokbereitstellung', 'sb', 'b1e', 25),
];

export function westhafenTracks() {
  return levelNetwork(NODES, [
    ...mainEdges(),
    ...junctionEdges(),
    ...bayEdges(),
    ...loopEdges(),
    ...cleaningEdges(),
    ...freightEdges(),
    ...harbourEdges(),
    ...depot.edges,
  ]);
}
