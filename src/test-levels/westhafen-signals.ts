import { bufferStop } from '../simulation/world-stop-markers';
import { NODES } from './westhafen-tracks';
import type {
  Network,
  Signal,
  StopMarker,
  TrackPosition,
} from '../shared/types';

const ENTRY = 400;
const DISTANT = 1100;

const at = (
  edgeId: string,
  distance: number,
  direction: 1 | -1,
): TrackPosition => ({ edgeId, distance, direction });

function signal(
  id: string,
  name: string,
  kind: Signal['kind'],
  position: TrackPosition,
  interlockingId: string,
  extras: Partial<Signal> = {},
): Signal {
  return {
    id,
    name,
    kind,
    position,
    interlockingId,
    enabled: true,
    ...extras,
  };
}

function clearance(n: Network, node: string, edgeId: string) {
  const id = n.switches.find((sw) => sw.nodeId === node)!.id;
  return n.turnouts.find((t) => t.switchId === id)!.clearance[edgeId];
}

function beforeEnd(n: Network, edgeId: string, switchId: string) {
  const length = n.edges[edgeId].geometry.length;
  return at(edgeId, length - clearance(n, switchId, edgeId) - 3, 1);
}

function afterStart(n: Network, edgeId: string, switchId: string) {
  return at(edgeId, clearance(n, switchId, edgeId) + 3, -1);
}

function back(position: TrackPosition, metres: number): TrackPosition {
  return {
    ...position,
    distance: position.distance - position.direction * metres,
  };
}

function crossingStart(n: Network, edgeId: string) {
  const member = n.crossings
    .flatMap((c) => c.members)
    .find((m) => m.edgeId === edgeId)!;
  return member.low;
}

type Row = [
  id: string,
  name: string,
  kind: Signal['kind'],
  position: TrackPosition,
  box: string,
  extras?: Partial<Signal>,
];

const build = (rows: Row[]) =>
  rows.map(([id, name, kind, position, box, extras]) =>
    signal(id, name, kind, position, box, extras),
  );

function lineSignals(): Signal[] {
  return build([
    [
      'Va',
      'Vorsignal der Einfahrt A',
      'distant',
      at('p2w', DISTANT, -1),
      'Ww',
      { distantFor: 'A' },
    ],
    [
      'A',
      'Einfahrt West',
      'semaphore',
      at('p2w', ENTRY, -1),
      'Ww',
      { arms: 2 },
    ],
    ['B', 'Einfahrt Ost', 'semaphore', at('p1e', ENTRY, -1), 'Wo', { arms: 2 }],
    [
      'Vb',
      'Vorsignal der Einfahrt B',
      'distant',
      at('p1e', DISTANT, -1),
      'Wo',
      { distantFor: 'B' },
    ],
  ]);
}

function exitSignals(n: Network): Signal[] {
  const p2 = at('p2', crossingStart(n, 'p2') - 10, 1);
  return build([
    [
      'N1',
      'Gleis P1 · Ausfahrt West',
      'semaphore',
      at('p1', 10, -1),
      'Ww',
      { arms: 1 },
    ],
    ['P2', 'Gleis P2 · Ausfahrt Ost', 'semaphore', p2, 'Wo', { arms: 1 }],
  ]);
}

function bayExitSignals(n: Network): Signal[] {
  const p3 = beforeEnd(n, 'p3', 'ep3'),
    p4 = beforeEnd(n, 'p4', 'ep4');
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

function shuntSignals(n: Network): Signal[] {
  const end = (id: string) => at(id, n.edges[id].geometry.length - 8, 1);
  return build([
    ['Sp3w', 'Gleis P3 · Kopf nach U1', 'ground', end('p3k'), 'Ww'],
    ['Sp4w', 'Gleis P4 · Kopf nach U1', 'ground', end('p4k'), 'Ww'],
    ['SpU1', 'U1 · Rangieren Ost', 'ground', end('u1'), 'Wo'],
    ['SpB1', 'B1 · Rangieren West', 'ground', afterStart(n, 'b1', 'sb'), 'Wo'],
    ['Sp3e', 'Gleis P3 · Rangieren von Ost', 'ground', at('p3o', 8, -1), 'Wo'],
    ['Sp4e', 'Gleis P4 · Rangieren von Ost', 'ground', at('p4o', 8, -1), 'Wo'],
  ]);
}

export function westhafenSignals(n: Network): Signal[] {
  return [
    ...lineSignals(),
    ...exitSignals(n),
    ...bayExitSignals(n),
    ...shuntSignals(n),
  ];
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
  'p3k',
  'p4k',
  'b1',
  'shed',
  'k1',
  'z1b',
  'f1',
  'f2',
  'l1',
  'q1',
  'ha',
];

export function westhafenMarkers(n: Network): StopMarker[] {
  return [
    board('H-P1', 'Halttafel Gleis P1', at('p1', 30 - NODES.x1b.x, -1)),
    board('H-P2', 'Halttafel Gleis P2', at('p2', 200 - NODES.x1a.x, 1)),
    board('H-P3', 'Halttafel Gleis P3', afterStart(n, 'p3', 'wp3')),
    board('H-P4', 'Halttafel Gleis P4', afterStart(n, 'p4', 'wp4')),
    shuntLimit(
      'Ra-P3',
      'Rangierhalttafel vor Kreuzung P2',
      beforeEnd(n, 'p3o', 'ekS'),
    ),
    shuntLimit('Ra-P4', 'Rangierhalttafel Ausfahrt P4', at('p4o', 60, 1)),
    ...BUFFERED.map((id) => bufferStop(n, id, `Prellbock ${n.edges[id].name}`)),
  ];
}
