import { line } from '../simulation/geometry';
import {
  TURNOUT_ANGLE,
  TURNOUT_RADIUS,
  sCurve,
  curveEnd,
} from './westhafen-curves';
import { JUNCTION_NODES } from './westhafen-junctions';
import { X, Y } from './westhafen-layout';
import { ladder } from './westhafen-ladder';
import type { EdgePlan } from '../simulation/level-kit';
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

function throat(west: boolean) {
  const { gf, gfw, gf2, gfe } = JUNCTION_NODES;
  const south = west ? gf : gf2;
  const north = west ? gfw : gfe;
  const fork = p(west ? X.ladderWest + 50 : X.ladderEast - 50, Y.g5);
  const toNorth = sCurve(south, west, Y.g5 - Y.g1);
  const toSouth = sCurve(north, west, Y.g1 - Y.g5);
  const toSix = sCurve(fork, west, Y.g6 - Y.g5);
  return { toNorth, toSouth, toSix, fork };
}

const west = throat(true);
const eastHead = throat(false);

export const FREIGHT_NODES: Record<string, Point> = {
  glw0: p(X.ladderWest, Y.g1),
  gle0: p(X.ladderEast, Y.g1),
  ...westLadder.nodes,
  ...eastLadder.nodes,
  gws: curveEnd(west.toSouth),
  gwn: curveEnd(west.toNorth),
  ges: curveEnd(eastHead.toSouth),
  gen: curveEnd(eastHead.toNorth),
  g5w: west.fork,
  g5e: eastHead.fork,
  g6w: curveEnd(west.toSix),
  g6e: curveEnd(eastHead.toSix),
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

const approachEdges = () => [
  edge('wSouth', 'West · Einfahrgleis', 'gf', 'gws'),
  edge('wNorth', 'West · Ausfahrgleis', 'gfw', 'gwn'),
  edge('wToNorth', 'West · Wechsel nach Norden', 'gf', 'gwn', west.toNorth),
  edge('wToSouth', 'West · Wechsel nach Süden', 'gfw', 'gws', west.toSouth),
  edge('eSouth', 'Ost · Ausfahrgleis', 'gf2', 'ges'),
  edge('eNorth', 'Ost · Einfahrgleis', 'gfe', 'gen'),
  edge('eToNorth', 'Ost · Wechsel nach Norden', 'gf2', 'gen', eastHead.toNorth),
  edge('eToSouth', 'Ost · Wechsel nach Süden', 'gfe', 'ges', eastHead.toSouth),
];

export const freightEdges = (): EdgePlan[] => [
  ...approachEdges(),
  edge('g1w', 'Gleis G1 · Westkopf', 'gws', 'glw0'),
  edge('g1', 'Gleis G1', 'glw0', 'gle0'),
  edge('g2', 'Gleis G2', 'g2w', 'g2e'),
  edge('g3', 'Gleis G3', 'g3w', 'g3e'),
  edge('g4', 'Gleis G4', 'g4w', 'g4e'),
  edge('g1o', 'Gleis G1 · Ostkopf', 'gle0', 'ges'),
  edge('gnwl', 'Nordgruppe · Westkopf', 'gwn', 'g5w'),
  edge('gnel', 'Nordgruppe · Ostkopf', 'g5e', 'gen'),
  edge('g5', 'Gleis G5', 'g5w', 'g5e'),
  edge('g6', 'Gleis G6', 'g6w', 'g6e'),
  edge('g6wL', 'G6 · Westkopf', 'g5w', 'g6w', west.toSix),
  edge('g6eL', 'G6 · Ostkopf', 'g5e', 'g6e', eastHead.toSix),
  ...westLadder.edges,
  ...eastLadder.edges,
];

export const FREIGHT_SWITCHES: LadderSwitch[] = [
  ['wg', 'p2w', 'p2wk', 'gw'],
  ['j1', 'p1w', 'p1wk', 'gx'],
  ['gf', 'gx1', 'wSouth', 'wToNorth'],
  ['gh', 'gx1', 'gw', 'hz'],
  ['glw0', 'g1w', 'g1', westLadder.firstEdge],
  ['gle0', 'g1o', 'g1', eastLadder.firstEdge],
  ['gf2', 'ga', 'eSouth', 'eToNorth'],
  ['ju', 'p1o3', 'p1o2', 'gu'],
  ['je', 'p2o3', 'p2o2', 'ga'],
  ...westLadder.switches,
  ...eastLadder.switches,
];

export const NORTH_SWITCHES: LadderSwitch[] = [
  ['g5w', 'gnwl', 'g5', 'g6wL'],
  ['gwn', 'gnwl', 'wNorth', 'wToNorth'],
  ['g5e', 'gnel', 'g5', 'g6eL'],
  ['gen', 'gnel', 'eNorth', 'eToNorth'],
  ['gfw', 'gx', 'wNorth', 'wToSouth'],
  ['gws', 'g1w', 'wSouth', 'wToSouth'],
  ['gfe', 'gu', 'eNorth', 'eToSouth'],
  ['ges', 'g1o', 'eSouth', 'eToSouth'],
];
