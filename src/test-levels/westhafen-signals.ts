import { bufferStop } from '../simulation/world-stop-markers';
import { nearest } from '../simulation/geometry';
import { PLATFORM_P1, X } from './westhafen-layout';
import { NODES } from './westhafen-tracks';
import { afterStart, at, back, build } from './westhafen-signal-kit';
import { freightMarkers, freightSignals } from './westhafen-freight-signals';
import type {
  Network,
  Signal,
  StopMarker,
  TrackPosition,
} from '../shared/types';

const ENTRY = 400;
const DISTANT = 1100;

function crossingStart(n: Network, edgeId: string) {
  const member = n.crossings
    .flatMap((c) => c.members)
    .find((m) => m.edgeId === edgeId)!;
  return member.low;
}

function lineSignals(): Signal[] {
  return build([
    [
      'Va',
      'Vorsignal der Einfahrt A',
      'distant',
      at('p2w', DISTANT, -1),
      'Aw',
      { distantFor: 'A' },
    ],
    [
      'A',
      'Einfahrt West',
      'semaphore',
      at('p2w', ENTRY, -1),
      'Aw',
      { arms: 2 },
    ],
    ['B', 'Einfahrt Ost', 'semaphore', at('p1e', ENTRY, -1), 'Ao', { arms: 2 }],
    [
      'Vb',
      'Vorsignal der Einfahrt B',
      'distant',
      at('p1e', DISTANT, -1),
      'Ao',
      { distantFor: 'B' },
    ],
  ]);
}

function exitSignals(n: Network): Signal[] {
  const n2 = afterStart(n, 'p2', 'postFork');
  const west = NODES.postFork.x + n2.distance;
  const east = NODES.postFork.x + crossingStart(n, 'p2') - 10;
  const n1 = at('p1', west - NODES.x1b.x, -1);
  const p1 = at('p1', east - NODES.x1b.x, 1);
  const p2 = at('p2', east - NODES.postFork.x, 1);
  return build([
    ['N1', 'Gleis P1 · Ausfahrt West', 'semaphore', n1, 'Ww', { arms: 1 }],
    ['N2', 'Gleis P2 · Ausfahrt West', 'semaphore', n2, 'Ww', { arms: 2 }],
    ['P1', 'Gleis P1 · Ausfahrt Ost', 'semaphore', p1, 'Wo', { arms: 2 }],
    ['P2', 'Gleis P2 · Ausfahrt Ost', 'semaphore', p2, 'Wo', { arms: 1 }],
  ]);
}

function bayExitSignals(): Signal[] {
  const east = Math.min(X.p3Bend, X.p4Bend) - 10;
  const p3 = at('p3neck', east - X.ep3, 1),
    p4 = at('p4o', east - X.ep4, 1);
  return build([
    ['P3', 'Gleis P3 · Ausfahrt Ost', 'semaphore', p3, 'Wo', { arms: 1 }],
    ['P4', 'Gleis P4 · Ausfahrt Ost', 'semaphore', p4, 'Wo', { arms: 1 }],
    [
      'Sp3o',
      'Gleis P3 · Rangieren Ost',
      'ground',
      back(p3, 5),
      'Wo',
      { trainControlledBy: 'P3' },
    ],
    [
      'Sp4o',
      'Gleis P4 · Rangieren Ost',
      'ground',
      back(p4, 5),
      'Wo',
      { trainControlledBy: 'P4' },
    ],
  ]);
}

function withGroundForms(signals: Signal[]): Signal[] {
  const grouped = new Set(signals.flatMap((s) => s.groupEdges ?? []));
  return signals.map((s) =>
    s.kind !== 'ground'
      ? s
      : {
          ...s,
          form:
            s.trainControlledBy || grouped.has(s.position.edgeId)
              ? 'mast'
              : 'low',
        },
  );
}

function cleaningSignals(n: Network) {
  return build([
    [
      'SpR1',
      'R1 · Ausfahrt zum Bahnhof',
      'ground',
      afterStart(n, 'r1', 'wr2'),
      'Wo',
    ],
    [
      'SpR2',
      'R2 · Ausfahrt zum Bahnhof',
      'ground',
      afterStart(n, 'r2', 'wr2'),
      'Wo',
    ],
    [
      'SpR3',
      'R3 · Ausfahrt zum Bahnhof',
      'ground',
      afterStart(n, 'r3', 'wr1'),
      'Wo',
    ],
  ]);
}

export function westhafenSignals(n: Network): Signal[] {
  return withGroundForms([
    ...lineSignals(),
    ...exitSignals(n),
    ...bayExitSignals(),
    ...build([
      [
        'SpPost',
        'Bahnpost · Rangierausfahrt West',
        'ground',
        afterStart(n, 'post', 'postFork'),
        'Ww',
      ],
    ]),
    ...cleaningSignals(n),
    ...freightSignals(n),
  ]);
}

function board(id: string, name: string, position: TrackPosition): StopMarker {
  return { id, kind: 'stop', name, board: true, position, platform: true };
}

function shuntLimit(
  id: string,
  name: string,
  position: TrackPosition,
): StopMarker {
  return {
    id,
    kind: 'shuntLimit',
    name,
    board: true,
    position,
    platform: false,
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
  'coal2',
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

export function westhafenMarkers(n: Network): StopMarker[] {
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
    board('H-P3', 'Halttafel Gleis P3', afterStart(n, 'p3', 'wp3')),
    board('H-P4', 'Halttafel Gleis P4', afterStart(n, 'p4', 'wp4')),
    shuntLimit(
      'Ra-P3',
      'Rangierhalttafel vor Kreuzung P2',
      at('p3o', crossingStart(n, 'p3o') - 3, 1),
    ),
    shuntLimit('Ra-P4', 'Rangierhalttafel Ausfahrt P4', at('p4curve', 48, 1)),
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
      id: 'Wh-Ost',
      name: 'Streckengrenze Falkenried',
      kind: 'stop',
      board: false,
      platform: false,
      position: at('p2e', n.edges.p2e.geometry.length - 10, 1),
    },
  ];
}
