import { interlockings, switches } from '../interlocking-kit';
import { P3_EXIT, SLIP_NODES } from './slip';
import { X, Y } from './layout';
import { SIDING_SWITCHES } from './depot-sidings';
import { CLEANING_SWITCHES } from './cleaning';
import { FREIGHT_SWITCHES, NORTH_SWITCHES } from './freight-tracks';
import { HARBOUR_SWITCHES } from './harbour-tracks';
import type { Interlocking, Switch } from '../../shared/types';
import type { LadderSwitch } from './ladder';

const PASSENGER: LadderSwitch[] = [
  ['x1a', 'p2wm', 'p2lead', 'x1'],
  ['x1b', 'p1', 'p1wm', 'x1'],
  ['wp3', 'p3k', 'p3', 'u1p3'],
  ['wp4', 'p4k', 'p4', 'u1p4'],
  ['wu1', 'u1', 'u1p3', 'u1p4'],
  ['sa', 'u1', 'u1d', 'u1o3'],
  ['sb', 'u1d', 'b1', 'u1o4'],
  ['ep3', 'p3neck', 'p3', 'u1o3'],
  ['ep4', 'p4o', 'p4', 'u1o4'],
  ['w1', 'p1ok', 'p1', 'p3o'],
  ['w4', 'p2ok', 'p2', 'p4curve'],
  ['w2', 'p1ok', 'p1o2', 'w12'],
  ['w3', 'p2o2', 'p2ok', 'w12'],
  ['x4a', 'p2o3', 'p2e', 'x4'],
  ['x4b', 'p1e', 'p1o3', 'x4'],
];

const POSTS: Record<string, string[]> = {
  Aw: ['j1', 'wg'],
  Ao: ['ju', 'je', 'x4a', 'x4b', 'branchMerge', 'branchToe'],
  Ww: ['x2a', 'x2b', 'x1a', 'x1b', 'postFork'],
  Wo: [
    'ep3',
    'cleaningFork',
    'ep4',
    'ekRS',
    'ekRE',
    'w1',
    'w2',
    'w4',
    'w3',
    'branchDescent',
  ],
  Gw: ['gh', 'bwg', 'gf', 'glw0', 'glwn1', 'glwn2', 'g5w', 'gwn', 'gfw', 'gws'],
  Go: ['gle0', 'glen1', 'glen2', 'gf2', 'g5e', 'gen', 'gfe', 'ges'],
};

const WEST_EXIT: LadderSwitch[] = [
  ['x2a', 'p1wk', 'p1wm', 'x2'],
  ['x2b', 'p2wm', 'p2wk', 'x2'],
  ['postFork', 'p2lead', 'p2', 'post'],
];

const ALL = [
  ...PASSENGER,
  ...FREIGHT_SWITCHES,
  ...HARBOUR_SWITCHES,
  ...NORTH_SWITCHES,
  ...CLEANING_SWITCHES,
  ...WEST_EXIT,
  ['bws', 'bwz', 'bwMid', 'bwKohle'],
  ['bwm', 'bwMid', 'shed', 'bwBypass'],
  ['branchDescent', 'p2o2', 'p2o4', 'p5'],
  ['branchMerge', 'p5m', 'gu', 'p5'],
  ['branchToe', 'p5m', 'p5e', 'p5link'],
  ...SIDING_SWITCHES,
];
const ids = new Map(ALL.map(([node], i) => [node, `W${i + 1}`]));

function switchId(node: string) {
  const id = ids.get(node);
  if (!id) throw Error('Unbekannter Weichenknoten: ' + node);
  return id;
}

export function westhafenSwitches(boxes = westhafenInterlockings()): Switch[] {
  return switches(
    ALL.map(([node, stem, a, b]) => [switchId(node), node, stem, [a, b]]),
    boxes,
  );
}

const BOXES: [id: string, name: string, x: number, y: number][] = [
  ['Ww', 'Westhafen Personenbahnhof West', -60, -16],
  [
    'Wo',
    'Westhafen Personenbahnhof Ost',
    (SLIP_NODES.ekRE.x + P3_EXIT.end.point.x) / 2,
    (Y.p1 + Y.p3) / 2,
  ],
  ['Aw', 'Westhafen Abzweig West', X.westMerge - 6, -9],
  ['Ao', 'Westhafen Abzweig Ost', X.eastMerge + 6, -6],
  ['Gw', 'Westhafen Güterbahnhof West', -20, 72],
  ['Go', 'Westhafen Güterbahnhof Ost', 640, 72],
];

export function westhafenInterlockings(): Interlocking[] {
  return interlockings(
    BOXES.map(([id, name, x, y]) => [id, name, x, y, POSTS[id].map(switchId)]),
  );
}
