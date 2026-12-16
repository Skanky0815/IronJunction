import { line } from '../simulation/geometry';
import { levelNetwork } from './kit';
import { curveEnd, sCurve } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import { FREIGHT_NODES, freightEdges } from './westhafen-freight-tracks';
import { HARBOUR_NODES, harbourEdges } from './westhafen-harbour-tracks';
import {
  JUNCTION_NODES,
  W12_SEGMENTS,
  junctionEdges,
} from './westhafen-junctions';
import { P3_EXIT, SLIP_NODES, SLIP_SEGMENTS } from './westhafen-slip';
import { depotTracks } from './westhafen-depot';
import type { EdgePlan } from './kit';
import type { Cubic, Point } from '../shared/types';

const p = (x: number, y: number): Point => ({ x, y });

function bend(x: number, from: number, to: number) {
  const segments = sCurve(p(x, from), true, to - from);
  return { segments, end: curveEnd(segments) };
}

const p4Exit = bend(X.p4Bend, Y.p4, Y.p2);
const depot = depotTracks();

export const NODES: Record<string, Point> = {
  x1b: p(X.x1b, Y.p1),
  w1: P3_EXIT.end,
  w2: p(X.w2, Y.p1),
  w4: p4Exit.end,
  p3k: p(0, Y.p3),
  wp3: p(X.wp3, Y.p3),
  ep3: p(X.ep3, Y.p3),
  p4k: p(0, Y.p4),
  wp4: p(X.wp4, Y.p4),
  ep4: p(X.ep4, Y.p4),
  u1w: p(X.u1w, Y.u1),
  wu1: p(X.wu1, Y.u1),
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
  edge('p1', 'Gleis P1 · Bahnsteig I', 'x1b', 'w1', 60),
  edge('p1ok', 'Ostkopf · Gleis P1', 'w1', 'w2', 60),
  edge('p2', 'Gleis P2 · Bahnsteig I', 'x1a', 'ekE', 60),
  edge('p2x', 'Gleis P2 · Kreuzungsweiche', 'ekE', 'w4', 60),
  edge('p2ok', 'Ostkopf · Gleis P2', 'w4', 'w3', 60),
  edge('x1', 'Gleiswechsel West · P2–P1', 'x1a', 'x1b', 40, link('x1a', 'x1b')),
  edge('w12', 'Gleiswechsel Ost · P1–P2', 'w2', 'w3', 40, W12_SEGMENTS),
];

const bayEdges = (): EdgePlan[] => [
  edge('p3k', 'Gleis P3 · Kopf', 'p3k', 'wp3', 25),
  edge('p3', 'Gleis P3 · Bahnsteig IIa', 'wp3', 'ep3', 40),
  edge('p3o', 'Gleis P3 · Ausfahrt', 'ep3', 'ekS', 40, P3_EXIT.approach),
  edge('p3x', 'Gleis P3 · Kreuzungsweiche', 'ekS', 'w1', 40, P3_EXIT.onward),
  edge(
    'ks',
    'Kreuzungsweiche · Verbindungsbogen',
    'ekE',
    'ekS',
    40,
    SLIP_SEGMENTS,
  ),
  edge('p4k', 'Gleis P4 · Kopf', 'p4k', 'wp4', 25),
  edge('p4', 'Gleis P4 · Bahnsteig IIb', 'wp4', 'ep4', 40),
  edge('p4o', 'Gleis P4 · Ausfahrt', 'ep4', 'w4', 40, [
    line(NODES.ep4, p(X.p4Bend, Y.p4)),
    ...p4Exit.segments,
  ]),
];

const loopEdges = (): EdgePlan[] => [
  edge('u1p3', 'U1 · Verbindung P3 West', 'wp3', 'u1w', 25, link('wp3', 'u1w')),
  edge('u1w', 'U1 · Umfahrgleis West', 'u1w', 'wu1', 25),
  edge('u1p4', 'U1 · Verbindung P4 West', 'wp4', 'wu1', 25, link('wp4', 'wu1')),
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
    ...freightEdges(),
    ...harbourEdges(),
    ...depot.edges,
  ]);
}
