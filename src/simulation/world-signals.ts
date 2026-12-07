import type { Network, Signal, TrackPosition } from '../shared/types';
import { LINE_LAYOUT as L, eastLine, westLine } from './world-line-layout';

type SignalExtras = Pick<
  Signal,
  'distantFor' | 'trainControlledBy' | 'groupEdges' | 'arms' | 'blockPost'
>;

const HARP_GROUP = () => ['g2', 'g3', 'g4'];

function signal(
  id: string,
  name: string,
  kind: Signal['kind'],
  position: TrackPosition,
  interlockingId: string,
  extras: SignalExtras = {},
): Signal {
  const { distantFor, trainControlledBy, groupEdges, arms, blockPost } = extras;
  return {
    id,
    name,
    kind,
    ...(distantFor ? { distantFor } : {}),
    ...(trainControlledBy ? { trainControlledBy } : {}),
    position,
    interlockingId,
    enabled: true,
    ...(groupEdges ? { groupEdges } : {}),
    ...(arms ? { arms } : {}),
    ...(blockPost ? { blockPost } : {}),
  };
}

function at(
  edgeId: string,
  distance: number,
  direction: 1 | -1,
): TrackPosition {
  return { edgeId, distance, direction };
}

function clearance(network: Network, switchId: string, edgeId: string) {
  return network.turnouts.find((t) => t.switchId === switchId)!.clearance[
    edgeId
  ];
}

function beforeTurnoutAtEnd(
  network: Network,
  edgeId: string,
  switchId: string,
  gap = 3,
) {
  const length = network.edges[edgeId].geometry.length;
  return at(edgeId, length - clearance(network, switchId, edgeId) - gap, 1);
}

function beyondTurnoutAtStart(
  network: Network,
  edgeId: string,
  switchId: string,
) {
  return at(edgeId, clearance(network, switchId, edgeId) + 3, -1);
}

function stationExitSignals(network: Network): Signal[] {
  return [
    signal(
      'P',
      'Gruppenausfahrt Übergabe I / II / III · Ost',
      'semaphore',
      beforeTurnoutAtEnd(network, 'cd2', 'W04'),
      'Fo',
      { groupEdges: HARP_GROUP(), arms: 1 },
    ),
    signal(
      'Q',
      'Gruppenausfahrt West · Übergabe I / II / III',
      'semaphore',
      beyondTurnoutAtStart(network, 'ab', 'W01'),
      'Fw',
      { groupEdges: HARP_GROUP(), arms: 1 },
    ),
    signal(
      'P2',
      'Gleis 2 · Ausfahrt Ost',
      'semaphore',
      platformExitPosition(network, 'g1', 1),
      'Fo',
      { arms: 1 },
    ),
    ...platformShuntSignals(network),
  ];
}

function shiftedBack(position: TrackPosition, metres: number): TrackPosition {
  return {
    ...position,
    distance: position.distance - position.direction * metres,
  };
}

function platformShuntSignals(network: Network): Signal[] {
  return [
    signal(
      'Sp2o',
      'Gleis 2 · Rangieren Ost',
      'ground',
      shiftedBack(platformExitPosition(network, 'g1', 1), 5),
      'Fo',
      { trainControlledBy: 'P2' },
    ),
    signal(
      'Sp2w',
      'Gleis 2 · Rangieren West',
      'ground',
      shiftedBack(platformExitPosition(network, 'g1', -1), 5),
      'Fw',
      { trainControlledBy: 'Q2' },
    ),
  ];
}

function entrySignals(network: Network): Signal[] {
  return [
    signal(
      'Q2',
      'Gleis 2 · Ausfahrt West',
      'semaphore',
      platformExitPosition(network, 'g1', -1),
      'Fw',
      { arms: 1 },
    ),
    signal('F', 'Innere Einfahrt vor W04', 'semaphore', at('de', 55, -1), 'Fo'),
    signal('N', 'Einfahrt Ost', 'semaphore', eastLine(L.entry, true), 'Ai', {
      arms: 1,
    }),
    signal(
      'Vn',
      'Vorsignal der Einfahrt N',
      'distant',
      eastLine(L.entryDistant, true),
      'Ai',
      { distantFor: 'N' },
    ),
  ];
}

const HARP_SIGNAL_OFFSET = 80;

function harpWestDistance(network: Network, edgeId: string) {
  const start = (id: string) => network.nodes[network.edges[id].from].point.x;
  return HARP_SIGNAL_OFFSET + start('g3') - start(edgeId);
}

function harpTrackSignals(network: Network): Signal[] {
  return (['g2', 'g3', 'g4'] as const).flatMap((edgeId, i) => [
    signal(
      `Sp${i + 3}w`,
      `Gleis ${i + 3} · West`,
      'ground',
      at(edgeId, harpWestDistance(network, edgeId), -1),
      'Fw',
    ),
    signal(
      `Sp${i + 3}o`,
      `Gleis ${i + 3} · Ost`,
      'ground',
      edgeId === 'g4'
        ? beforeTurnoutAtEnd(network, 'g4', 'W18')
        : at(
            edgeId,
            network.edges[edgeId].geometry.length - HARP_SIGNAL_OFFSET,
            1,
          ),
      'Fo',
    ),
  ]);
}

function sidingSignals(network: Network): Signal[] {
  return [
    signal(
      'SpS',
      'Sägewerk',
      'ground',
      beyondTurnoutAtStart(network, 'sawLead', 'W05'),
      'Ai',
    ),
    signal(
      'SpG',
      'Ladegleis Güterschuppen',
      'ground',
      beyondTurnoutAtStart(network, 'goodsShed', 'W18'),
      'Fo',
    ),
    signal(
      'SpM',
      'Schotterwerk',
      'ground',
      beyondTurnoutAtStart(network, 'mineLead', 'W06'),
      'Ai',
    ),
  ];
}

function shuntingSignals(network: Network): Signal[] {
  return [
    signal('SpD', 'Bw · Ausfahrt', 'ground', at('bwLead', 55, -1), 'Fw'),
    signal('SpW', 'Westkopf · Rangieren', 'ground', at('west', 180, 1), 'Fw'),
    signal(
      'SpI',
      'Industrie · Einfahrt',
      'ground',
      beforeTurnoutAtEnd(network, 'de', 'W05', 15),
      'Ai',
    ),
    signal('SpO', 'Ostkopf · Rangieren', 'ground', at('de', 60, -1), 'Fo', {
      trainControlledBy: 'F',
    }),
  ];
}

function westernLineSignals(): Signal[] {
  return [
    signal('A', 'Einfahrt West', 'semaphore', westLine(L.entry, true), 'Fw'),
    signal(
      'Va',
      'Vorsignal der Einfahrt A',
      'distant',
      westLine(L.entryDistant, true),
      'Fw',
      { distantFor: 'A' },
    ),
  ];
}

export function buildSignals(network: Network): Signal[] {
  return withGroundForms([
    ...stationExitSignals(network),
    ...newPlatformSignals(network),
    ...entrySignals(network),
    ...harpTrackSignals(network),
    ...sidingSignals(network),
    ...shuntingSignals(network),
    ...westernLineSignals(),
    ...blockSignals(),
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

function blockSignals(): Signal[] {
  return [...eastBlockSignals(), ...westBlockSignals()];
}

function westBlockSignals(): Signal[] {
  const extras = { arms: 1 as const, blockPost: 'Bkw' };
  return [
    signal(
      'Bkw1',
      'Blocksignal Westhafen · Einfahrt',
      'semaphore',
      westLine(L.block, true),
      'Bkw',
      extras,
    ),
    signal(
      'Bkw2',
      'Blocksignal Westhafen · Ausfahrt',
      'semaphore',
      westLine(L.block, false),
      'Bkw',
      extras,
    ),
    blockDistant('Vbkw1', 'Bkw1', westLine(L.blockDistant, true), 'Bkw'),
    blockDistant('Vbkw2', 'Bkw2', westLine(L.exitDistant, false), 'Bkw'),
  ];
}

function eastBlockSignals(): Signal[] {
  const extras = { arms: 1 as const, blockPost: 'Bk' };
  return [
    signal(
      'Bk1',
      'Blocksignal Lindenau · Einfahrt',
      'semaphore',
      eastLine(L.block, true),
      'Bk',
      extras,
    ),
    signal(
      'Bk2',
      'Blocksignal Lindenau · Ausfahrt',
      'semaphore',
      eastLine(L.block, false),
      'Bk',
      extras,
    ),
    blockDistant('Vbk1', 'Bk1', eastLine(L.blockDistant, true), 'Bk'),
    blockDistant('Vbk2', 'Bk2', eastLine(L.exitDistant, false), 'Bk'),
  ];
}

function blockDistant(
  id: string,
  main: string,
  position: TrackPosition,
  post: string,
) {
  return signal(
    id,
    `Vorsignal des Blocksignals ${main}`,
    'distant',
    position,
    post,
    { distantFor: main },
  );
}

function newPlatformSignals(n: Network): Signal[] {
  return ([1, -1] as const).flatMap((direction) => {
    const east = direction === 1,
      main = east ? 'P1' : 'Q1';
    const position = platformExitPosition(n, 'g0', direction);
    const box = east ? 'Fo' : 'Fw';
    return [
      signal(
        main,
        `Gleis 1 · Ausfahrt ${east ? 'Ost' : 'West'}`,
        'semaphore',
        position,
        box,
        { arms: 2 },
      ),
      signal(
        east ? 'Sp1o' : 'Sp1w',
        `Gleis 1 · Rangieren ${east ? 'Ost' : 'West'}`,
        'ground',
        shiftedBack(position, 5),
        box,
        { trainControlledBy: main },
      ),
    ];
  });
}

function platformExitPosition(n: Network, edgeId: string, direction: 1 | -1) {
  const position =
    direction === 1
      ? beforeTurnoutAtEnd(n, edgeId, 'W13')
      : beyondTurnoutAtStart(n, edgeId, 'W12');
  return shiftedBack(position, 10);
}
