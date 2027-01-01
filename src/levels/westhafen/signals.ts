import { bufferStop } from '../../simulation/track-markers';
import { nearest } from '../../simulation/geometry';
import { PLATFORM_P1, X } from './layout';
import { NODES } from './tracks';
import { afterStart, beforeEnd, at, back, build } from '../signal-kit';
import { freightMarkers, freightSignals } from './freight-signals';
import {
  COVER,
  EAST_LIMIT,
  junctionSignals,
  WEST_ENTRY,
} from './junction-signals';
import type {
  Network,
  Signal,
  StopMarker,
  TrackPosition,
} from '../../shared/types';

const LIMIT_GAP = 30;
const ENTRY = 400;
const DISTANT = 1100;

function crossingStart(n: Network, edgeId: string) {
  const member = n.crossings
    .flatMap((c) => c.members)
    .find((m) => m.edgeId === edgeId)!;
  return member.low;
}

function lineSignals(): Signal[] {
  return (
    [
      ['A', 'Großstadt', 'p2w', 'Aw'],
      ['B', 'Rosenburg', 'p1e', 'Ao'],
      ['C', 'Falkenried', 'p5e', 'Ao'],
    ] as const
  ).flatMap(([id, name, edge, box]) =>
    build([
      [
        'V' + id.toLowerCase(),
        'Vorsignal der Einfahrt ' + id,
        'distant',
        at(edge, DISTANT, -1),
        box,
        { distantFor: id },
      ],
      [
        id,
        'Einfahrt ' + name,
        'semaphore',
        at(edge, ENTRY, -1),
        box,
        { arms: 2 },
      ],
    ]),
  );
}

function exitSignals(n: Network): Signal[] {
  const n2 = at('p2', COVER, -1);
  const west = NODES.postFork.x + n2.distance;
  const east = NODES.postFork.x + crossingStart(n, 'p2') - 10;
  const n1 = at('p1', west - NODES.x1b.x, -1);
  const p1 = at('p1', east - NODES.x1b.x, 1);
  const p2 = at('p2', east - NODES.postFork.x, 1);
  return build([
    ['N1', 'Gleis P1 · Ausfahrt West', 'semaphore', n1, 'Ww', { arms: 1 }],
    ['N2', 'Gleis P2 · Ausfahrt West', 'semaphore', n2, 'Ww', { arms: 2 }],
    ['P1', 'Gleis P1 · Ausfahrt Ost', 'semaphore', p1, 'Wo', { arms: 2 }],
    ['P2', 'Gleis P2 · Ausfahrt Ost', 'semaphore', p2, 'Wo', { arms: 2 }],
    ...joint('Sp1w', 'Gleis P1 · Rangieren West', n1, 'Ww', 'N1'),
    ...joint('Sp2w', 'Gleis P2 · Rangieren West', n2, 'Ww', 'N2'),
    ...joint('Sp1o', 'Gleis P1 · Rangieren Ost', p1, 'Wo', 'P1'),
    ...joint('Sp2o', 'Gleis P2 · Rangieren Ost', p2, 'Wo', 'P2'),
  ]);
}

function joint(
  id: string,
  name: string,
  main: TrackPosition,
  box: string,
  trainControlledBy: string,
): Parameters<typeof build>[0] {
  return [[id, name, 'ground', back(main, 5), box, { trainControlledBy }]];
}

function bayExitSignals(n: Network): Signal[] {
  const east = Math.min(X.p3Bend, X.p4Bend) - 10;
  const p3 = at('p3neck', n.edges.p3neck.geometry.length / 2, 1),
    p4 = at('p4o', east - X.ep4, 1);
  return build([
    ['P3', 'Gleis P3 · Ausfahrt Ost', 'semaphore', p3, 'Wo', { arms: 2 }],
    ['P4', 'Gleis P4 · Ausfahrt Ost', 'semaphore', p4, 'Wo', { arms: 2 }],
    ...joint('Sp3o', 'Gleis P3 · Rangieren Ost', p3, 'Wo', 'P3'),
    ...joint('Sp4o', 'Gleis P4 · Rangieren Ost', p4, 'Wo', 'P4'),
  ]);
}

function cleaningSignals(n: Network) {
  return build([
    ['SpR1', 'R1 · Ausfahrt zum Bahnhof', 'ground', afterStart(n, 'r1'), 'Wo'],
    ['SpR2', 'R2 · Ausfahrt zum Bahnhof', 'ground', afterStart(n, 'r2'), 'Wo'],
    ['SpR3', 'R3 · Ausfahrt zum Bahnhof', 'ground', afterStart(n, 'r3'), 'Wo'],
  ]);
}

export function westhafenSignals(n: Network): Signal[] {
  return [
    ...lineSignals(),
    ...exitSignals(n),
    ...bayExitSignals(n),
    ...build([
      [
        'SpPost',
        'Bahnpost · Rangierausfahrt West',
        'ground',
        afterStart(n, 'post'),
        'Ww',
      ],
    ]),
    ...cleaningSignals(n),
    ...freightSignals(n),
    ...junctionSignals(n),
  ];
}

function board(id: string, name: string, position: TrackPosition): StopMarker {
  return { id, kind: 'stop', name, board: true, position, platform: true };
}

function shuntLimit(
  id: string,
  name: string,
  position: TrackPosition,
  pullOutSignal?: string,
): StopMarker {
  return {
    id,
    kind: 'shuntLimit',
    name,
    board: true,
    position,
    platform: false,
    ...(pullOutSignal ? { pullOutSignal } : {}),
  };
}

const BUFFERED = [
  'post',
  'r1',
  'r2',
  'r3',
  'p3k',
  'p4k',
  'b1',
  'coal',
  'bwStutzen',
  'stall1',
  'stall2',
  'stall3',
  'stall4',
  'stall5',
  'k1',
  'k2',
  'k3',
  'z1b',
  'f1',
  'f2',
  'l1',
  'q1',
  'ha',
];

function p4East(n: Network) {
  const end = X.platformEast - 5 - NODES.wp4.x;
  return at('p4', Math.min(end, beforeEnd(n, 'p4').distance), 1);
}

function platformBoards(n: Network): StopMarker[] {
  const west = X.platformWest;
  return [
    board(
      'H-P1',
      'Halttafel Gleis P1',
      at(
        'p1',
        nearest(n.edges.p1.geometry, { x: west + 10, y: PLATFORM_P1 }).distance,
        -1,
      ),
    ),
    board(
      'H-P2',
      'Halttafel Gleis P2',
      at('p2', west + 180 - NODES.postFork.x, 1),
    ),
    board('H-P3', 'Halttafel Gleis P3', afterStart(n, 'p3')),
    board('H-P4', 'Halttafel Gleis P4', afterStart(n, 'p4')),
    board('H-P1-E', 'Halttafel P1 Ost', at('p1', west + 180 - NODES.x1b.x, 1)),
    board(
      'H-P2-W',
      'Halttafel P2 West',
      at('p2', west + 10 - NODES.postFork.x, -1),
    ),
    board('H-P3-E', 'Halttafel P3 Ost', beforeEnd(n, 'p3')),
    board('H-P4-E', 'Halttafel P4 Ost', p4East(n)),
  ];
}

function westLimits(): StopMarker[] {
  return [
    shuntLimit(
      'Ra-Post',
      'Rangierhalttafel Bahnpost West',
      at('p2wk', WEST_ENTRY.distance + LIMIT_GAP, -1),
      'SpW2',
    ),
    shuntLimit(
      'Ra-P1w',
      'Rangierhalttafel Westkopf P1',
      at('p1wk', COVER + LIMIT_GAP, -1),
      'SpW1',
    ),
  ];
}

function eastLimits(): StopMarker[] {
  const board = (edgeId: string, from: number) =>
    at(edgeId, EAST_LIMIT - from, 1);
  const p1 = board('p1o2', NODES.w2.x);
  const p2 = board('p2o2', NODES.w3.x);
  return [
    shuntLimit('Ra-O1', 'Rangierhalttafel Ostkopf P1', p1, 'SpO1'),
    shuntLimit('Ra-O2', 'Rangierhalttafel Ostkopf P2', p2, 'SpO2'),
  ];
}

export function westhafenMarkers(n: Network): StopMarker[] {
  return [
    ...platformBoards(n),
    shuntLimit(
      'Ra-P3',
      'Rangierhalttafel vor Kreuzung P2',
      at('p3o', crossingStart(n, 'p3o') - 3, 1),
    ),
    ...westLimits(),
    ...eastLimits(),
    shuntLimit('Ra-P4', 'Rangierhalttafel Ausfahrt P4', at('p4curve', 48, 1)),
    {
      ...board(
        'H-Bw6',
        'Rauchkammerplatz Gleis 6',
        at('stall6', n.edges.stall6.geometry.length - 2, 1),
      ),
      platform: false,
    },
    ...exitMarkers(n),
    ...BUFFERED.map((id) => bufferStop(n, id, `Prellbock ${n.edges[id].name}`)),
    ...freightMarkers(n),
  ];
}

function exitMarkers(n: Network): StopMarker[] {
  return [
    {
      id: 'Wh-West',
      name: 'Streckengrenze Großstadt',
      kind: 'stop',
      board: false,
      platform: false,
      position: at('p1w', n.edges.p1w.geometry.length - 10, 1),
    },
    {
      id: 'Wh-Falkenried',
      name: 'Streckengrenze Falkenried',
      kind: 'stop',
      board: false,
      platform: false,
      position: at('p5e', n.edges.p5e.geometry.length - 10, 1),
    },
    {
      id: 'Wh-Ost',
      name: 'Streckengrenze Rosenburg',
      kind: 'stop',
      board: false,
      platform: false,
      position: at('p2e', n.edges.p2e.geometry.length - 10, 1),
    },
  ];
}
