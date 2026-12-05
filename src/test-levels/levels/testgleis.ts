import { line, parallelOffset } from '../../simulation/geometry';
import { bufferStop } from '../../simulation/world-stop-markers';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
  withTurnouts,
} from '../kit';
import type { EdgePlan, TestLevel } from '../kit';
import type { Network, Signal } from '../../shared/types';

const TOE = 150;
const END = 450;
const SPACING = 4.5;
const LEAD = 70;

const NODES = {
  west: { x: 0, y: 0 },
  weiche: { x: TOE, y: 0 },
  ost1: { x: END, y: 0 },
  ost2: { x: END, y: SPACING },
};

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
    to: 'ost1',
    segments: straight(NODES.weiche, NODES.ost1),
  },
  {
    id: 'gleis2',
    name: 'Testgleis · Gleis 2',
    from: 'weiche',
    to: 'ost2',
    segments: [
      ...parallelOffset(NODES.weiche, 0, LEAD, SPACING),
      line({ x: TOE + LEAD, y: SPACING }, NODES.ost2),
    ],
  },
];

function tracks() {
  const network = levelNetwork(NODES, EDGES);
  network.switches = [
    {
      id: 'W1',
      nodeId: 'weiche',
      stem: 'zufahrt',
      branches: ['gleis1', 'gleis2'],
      active: 'gleis1',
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

function signal(
  id: string,
  name: string,
  kind: Signal['kind'],
  edgeId: string,
  distance: number,
  direction: 1 | -1,
): Signal {
  return {
    id,
    name,
    kind,
    position: { edgeId, distance, direction },
    interlockingId: 'Tw',
    enabled: true,
    ...(kind === 'semaphore' ? { arms: 2 as const } : {}),
  };
}

function equip(network: Network) {
  const fouling = network.turnouts[0].fouling + 3;
  network.signals = [
    signal('A', 'Einfahrt Testgleis', 'semaphore', 'zufahrt', TOE - 40, 1),
    signal('Sp1', 'Gleis 1 · Rangieren West', 'ground', 'gleis1', fouling, -1),
    signal('Sp2', 'Gleis 2 · Rangieren West', 'ground', 'gleis2', fouling, -1),
  ];
  network.stopMarkers = [
    bufferStop(network, 'zufahrt', 'Prellbock Zufahrt'),
    bufferStop(network, 'gleis1', 'Prellbock Gleis 1'),
    bufferStop(network, 'gleis2', 'Prellbock Gleis 2'),
  ];
  return network;
}

export function testgleisState() {
  const fleet = falkenriedFleet();
  const wagons = ['wagen-01', 'wagen-02', 'wagen-03'];
  return levelState(
    equip(tracks()),
    [fleet['lok-01'], ...wagons.map((id) => fleet[id])],
    [
      parked('t3', ['lok-01'], 'zufahrt', 60, 'Bereit'),
      parked('wagen', wagons, 'gleis2', 260, 'Abgestellt'),
    ],
  );
}

export const level: TestLevel = {
  id: 'testgleis',
  title: { name: 'Testgleis', kind: 'Weiche · Signale · Stellwerk' },
  build: testgleisState,
};
