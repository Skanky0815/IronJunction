import { FREIGHT_SWITCHES } from './westhafen-freight-tracks';
import { HARBOUR_SWITCHES } from './westhafen-harbour-tracks';
import type { Interlocking, Switch } from '../shared/types';
import type { LadderSwitch } from './westhafen-ladder';

const PASSENGER: LadderSwitch[] = [
  ['x1a', 'p2wk', 'p2', 'x1'],
  ['x1b', 'p1', 'p1wk', 'x1'],
  ['wp3', 'p3k', 'p3', 'u1p3'],
  ['wp4', 'p4k', 'p4', 'u1p4'],
  ['wu1', 'u1', 'u1w', 'u1p4'],
  ['sa', 'u1', 'u1d', 'u1o3'],
  ['sb', 'u1d', 'b1', 'u1o4'],
  ['ep3', 'p3o', 'p3', 'u1o3'],
  ['ep4', 'p4o', 'p4', 'u1o4'],
  ['ekS', 'p3o', 'p3x', 'ks'],
  ['ekE', 'p2x', 'p2', 'ks'],
  ['w1', 'p1ok', 'p1', 'p3x'],
  ['w4', 'p2ok', 'p2x', 'p4o'],
  ['w2', 'p1ok', 'p1o2', 'w12'],
  ['w3', 'p2o2', 'p2ok', 'w12'],
  ['x4a', 'p2o3', 'p2e', 'x4'],
  ['x4b', 'p1e', 'p1o3', 'x4'],
];

const POSTS: Record<string, string[]> = {
  Ww: ['j1', 'wg', 'x1a', 'x1b', 'wp3', 'wp4', 'wu1'],
  Wo: [
    'sa',
    'sb',
    'ep3',
    'ep4',
    'ekS',
    'ekE',
    'w1',
    'w4',
    'w2',
    'w3',
    'je',
    'ju',
    'x4a',
    'x4b',
  ],
  Gw: ['gh', 'bwg', 'gf', 'glw0', 'glwn1', 'glwn2'],
  Go: ['gle0', 'glen1', 'glen2', 'gf2'],
};

const ALL = [...PASSENGER, ...FREIGHT_SWITCHES, ...HARBOUR_SWITCHES];
const POSTED = Object.values(POSTS).flat();

function switchId(node: string) {
  return `W${ALL.findIndex(([n]) => n === node) + 1}`;
}

export function westhafenSwitches(): Switch[] {
  return ALL.map(([nodeId, stem, a, b]) => ({
    id: switchId(nodeId),
    ...(POSTED.includes(nodeId) ? {} : { hand: true }),
    nodeId,
    stem,
    branches: [a, b],
    active: a,
  }));
}

const BOXES: [id: string, name: string, x: number, y: number][] = [
  ['Ww', 'Westhafen Personenbahnhof West', -60, -16],
  ['Wo', 'Westhafen Personenbahnhof Ost', 560, -16],
  ['Gw', 'Westhafen Güterbahnhof West', -20, 72],
  ['Go', 'Westhafen Güterbahnhof Ost', 640, 72],
];

export function westhafenInterlockings(): Interlocking[] {
  return BOXES.map(([id, name, x, y]) => ({
    id,
    name,
    point: { x, y },
    switchIds: POSTS[id].map(switchId),
  }));
}
