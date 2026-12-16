import { line } from '../simulation/geometry';
import { TURNOUT_ANGLE, TURNOUT_RADIUS } from './westhafen-curves';
import { JUNCTION_NODES } from './westhafen-junctions';
import { X, Y } from './westhafen-layout';
import { ladder } from './westhafen-ladder';
import type { EdgePlan } from './kit';
import type { LadderSwitch } from './westhafen-ladder';
import type { Point } from '../shared/types';
import type { Pose } from './westhafen-curves';

const p = (x: number, y: number): Point => ({ x, y });
const east = (x: number, y: number): Pose => ({ point: p(x, y), heading: 0 });
const SPEED = 30;

const westLadder = ladder({
  prefix: 'glw',
  name: 'Güterbahnhof · Weichenstraße West',
  speed: SPEED,
  radius: TURNOUT_RADIUS,
  startNode: 'glw0',
  start: east(X.ladderWest, Y.g1),
  lead: [['arc', TURNOUT_ANGLE, TURNOUT_RADIUS]],
  trackHeading: 0,
  tracks: [
    { y: Y.g2, node: 'g2w' },
    { y: Y.g3, node: 'g3w' },
    { y: Y.g4, node: 'g4w' },
  ],
});

const eastLadder = ladder({
  prefix: 'gle',
  name: 'Güterbahnhof · Weichenstraße Ost',
  speed: SPEED,
  radius: TURNOUT_RADIUS,
  startNode: 'gle0',
  start: { point: p(X.ladderEast, Y.g1), heading: Math.PI },
  lead: [['arc', -TURNOUT_ANGLE, TURNOUT_RADIUS]],
  trackHeading: Math.PI,
  tracks: [
    { y: Y.g2, node: 'g2e' },
    { y: Y.g3, node: 'g3e' },
    { y: Y.g4, node: 'g4e' },
  ],
});

export const FREIGHT_NODES: Record<string, Point> = {
  glw0: p(X.ladderWest, Y.g1),
  gle0: p(X.ladderEast, Y.g1),
  ...westLadder.nodes,
  ...eastLadder.nodes,
};

const at = (id: string) => FREIGHT_NODES[id] ?? JUNCTION_NODES[id];

function edge(
  id: string,
  name: string,
  from: string,
  to: string,
  segments?: EdgePlan['segments'],
  speed = SPEED,
): EdgePlan {
  return {
    id,
    name,
    from,
    to,
    speed,
    segments: segments ?? [line(at(from), at(to))],
  };
}

export const freightEdges = (): EdgePlan[] => [
  edge('g1w', 'Gleis G1 · Westkopf', 'gf', 'glw0'),
  edge('g1', 'Gleis G1', 'glw0', 'gle0'),
  edge('g2', 'Gleis G2', 'g2w', 'g2e'),
  edge('g3', 'Gleis G3', 'g3w', 'g3e'),
  edge('g4', 'Gleis G4', 'g4w', 'g4e'),
  edge('g1o', 'Gleis G1 · Ostkopf', 'gle0', 'gf2'),
  ...westLadder.edges,
  ...eastLadder.edges,
];

export const FREIGHT_SWITCHES: LadderSwitch[] = [
  ['wg', 'p2w', 'p2wk', 'gw'],
  ['j1', 'p1w', 'p1wk', 'gx'],
  ['gf', 'g1w', 'gw', 'gx1'],
  ['gh', 'gx1', 'gx', 'hz'],
  ['glw0', 'g1w', 'g1', westLadder.firstEdge],
  ['gle0', 'g1o', 'g1', eastLadder.firstEdge],
  ['gf2', 'g1o', 'ga', 'gu'],
  ['ju', 'p1o3', 'p1o2', 'gu'],
  ['je', 'p2o3', 'p2o2', 'ga'],
  ...westLadder.switches,
  ...eastLadder.switches,
];
