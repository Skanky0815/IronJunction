import { line, parallelOffset } from '../simulation/geometry';
import { levelNetwork, straight, withTurnouts } from './kit';
import type { EdgePlan } from './kit';
import type { Point } from '../shared/types';

export const TOE = 150;
export const HAND = 300;
const END = 450;
const SPACING = 4.5;
const LEAD = 70;

const NODES = {
  west: { x: 0, y: 0 },
  weiche: { x: TOE, y: 0 },
  hand: { x: HAND, y: 0 },
  ost1: { x: END, y: 0 },
  ost2: { x: END, y: SPACING },
  ost3: { x: END, y: -SPACING },
};

function siding(from: Point, x: number, offset: number) {
  return [
    ...parallelOffset(from, 0, LEAD, offset),
    line({ x: x + LEAD, y: offset }, { x: END, y: offset }),
  ];
}

const EDGES: EdgePlan[] = [
  {
    id: 'zufahrt',
    name: 'Testgleis · Zufahrt',
    from: 'west',
    to: 'weiche',
    segments: straight(NODES.west, NODES.weiche),
  },
  {
    id: 'gleis1',
    name: 'Testgleis · Gleis 1',
    from: 'weiche',
    to: 'hand',
    segments: straight(NODES.weiche, NODES.hand),
  },
  {
    id: 'gleis1ost',
    name: 'Testgleis · Gleis 1 Ost',
    from: 'hand',
    to: 'ost1',
    segments: straight(NODES.hand, NODES.ost1),
  },
  {
    id: 'gleis2',
    name: 'Testgleis · Gleis 2',
    from: 'weiche',
    to: 'ost2',
    segments: siding(NODES.weiche, TOE, SPACING),
  },
  {
    id: 'gleis3',
    name: 'Testgleis · Gleis 3',
    from: 'hand',
    to: 'ost3',
    segments: siding(NODES.hand, HAND, -SPACING),
  },
];

export function testgleisTracks() {
  const network = levelNetwork(NODES, EDGES);
  network.switches = [
    {
      id: 'W1',
      nodeId: 'weiche',
      stem: 'zufahrt',
      branches: ['gleis1', 'gleis2'],
      active: 'gleis1',
    },
    {
      hand: true,
      id: 'W2',
      nodeId: 'hand',
      stem: 'gleis1',
      branches: ['gleis1ost', 'gleis3'],
      active: 'gleis1ost',
    },
  ];
  network.interlockings = [
    {
      id: 'Tw',
      name: 'Testgleis West',
      point: { x: 120, y: -16 },
      switchIds: ['W1'],
    },
  ];
  return withTurnouts(network);
}
