import type { Network, Signal, TrackPosition } from '../shared/types';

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
) {
  const length = network.edges[edgeId].geometry.length;
  return at(edgeId, length - clearance(network, switchId, edgeId) - 3, 1);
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
      'P1',
      'Bahnsteiggleis · Ausfahrt Ost',
      'semaphore',
      beforeTurnoutAtEnd(network, 'g1', 'W04'),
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
      'Sp1o',
      'Gleis 1 · Rangieren Ost',
      'ground',
      shiftedBack(beforeTurnoutAtEnd(network, 'g1', 'W04'), 5),
      'Fo',
      { trainControlledBy: 'P1' },
    ),
    signal(
      'Sp1w',
      'Gleis 1 · Rangieren West',
      'ground',
      shiftedBack(beyondTurnoutAtStart(network, 'g1', 'W01'), 5),
      'Fw',
      { trainControlledBy: 'Q1' },
    ),
  ];
}

function entrySignals(network: Network): Signal[] {
  return [
    signal(
      'Q1',
      'Bahnsteiggleis · Ausfahrt West',
      'semaphore',
      beyondTurnoutAtStart(network, 'g1', 'W01'),
      'Fw',
      { arms: 1 },
    ),
    signal('A', 'Einfahrt West', 'semaphore', at('west', 185, 1), 'Fw'),
    signal('F', 'Innere Einfahrt vor W04', 'semaphore', at('de', 55, -1), 'Fo'),
    signal('N', 'Einfahrt Ost', 'semaphore', at('east', 90, -1), 'Ai', {
      arms: 1,
    }),
    signal(
      'Vn',
      'Vorsignal der Einfahrt N',
      'distant',
      at('east', 340, -1),
      'Ai',
      { distantFor: 'N' },
    ),
  ];
}

function harpTrackSignals(network: Network): Signal[] {
  return (['g2', 'g3', 'g4'] as const).flatMap((edgeId, i) => [
    signal(
      `Sp${i + 2}w`,
      `Gleis ${i + 2} · West`,
      'ground',
      at(edgeId, 80, -1),
      'Fw',
    ),
    signal(
      `Sp${i + 2}o`,
      `Gleis ${i + 2} · Ost`,
      'ground',
      at(edgeId, network.edges[edgeId].geometry.length - 80, 1),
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
      beyondTurnoutAtStart(network, 'saw', 'W05'),
      'Ai',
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
    signal(
      'SpDw',
      'Lokstation · Einfahrt',
      'ground',
      at('west', 60, -1),
      'Bw',
      {
        trainControlledBy: 'B',
      },
    ),
    signal('SpD', 'Lokstation · Ausfahrt', 'ground', at('depot', 80, -1), 'Bw'),
    signal('SpW', 'Westkopf · Rangieren', 'ground', at('west', 180, 1), 'Fw', {
      trainControlledBy: 'A',
    }),
    signal(
      'SpI',
      'Industrie · Einfahrt',
      'ground',
      beforeTurnoutAtEnd(network, 'de', 'W05'),
      'Ai',
    ),
    signal('SpO', 'Ostkopf · Rangieren', 'ground', at('de', 60, -1), 'Fo', {
      trainControlledBy: 'F',
    }),
  ];
}

function westernLineSignals(): Signal[] {
  return [
    signal('B', 'Ausfahrt West', 'semaphore', at('west', 55, -1), 'Bw', {
      arms: 1,
    }),
    signal('V', 'Einfahrt Westhafen', 'semaphore', at('lead', 100, -1), 'Bw', {
      arms: 1,
    }),
    signal(
      'Vv',
      'Vorsignal der Einfahrt V',
      'distant',
      at('lead', 300, -1),
      'Bw',
      { distantFor: 'V' },
    ),
  ];
}

export function buildSignals(network: Network): Signal[] {
  return [
    ...stationExitSignals(network),
    ...entrySignals(network),
    ...harpTrackSignals(network),
    ...sidingSignals(network),
    ...shuntingSignals(network),
    ...westernLineSignals(),
    ...blockSignals(),
  ];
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
      at('lead', 400, -1),
      'Bkw',
      extras,
    ),
    signal(
      'Bkw2',
      'Blocksignal Westhafen · Ausfahrt',
      'semaphore',
      at('lead', 400, 1),
      'Bkw',
      extras,
    ),
    blockDistant('Vbkw1', 'Bkw1', 'lead', 650, -1, 'Bkw'),
    blockDistant('Vbkw2', 'Bkw2', 'lead', 150, 1, 'Bkw'),
  ];
}

function eastBlockSignals(): Signal[] {
  const extras = { arms: 1 as const, blockPost: 'Bk' };
  return [
    signal(
      'Bk1',
      'Blocksignal Lindenau · Einfahrt',
      'semaphore',
      at('approachEast', 400, -1),
      'Bk',
      extras,
    ),
    signal(
      'Bk2',
      'Blocksignal Lindenau · Ausfahrt',
      'semaphore',
      at('approachEast', 400, 1),
      'Bk',
      extras,
    ),
    blockDistant('Vbk1', 'Bk1', 'approachEast', 650, -1, 'Bk'),
    blockDistant('Vbk2', 'Bk2', 'approachEast', 150, 1, 'Bk'),
  ];
}

function blockDistant(
  id: string,
  main: string,
  edgeId: string,
  distance: number,
  dir: 1 | -1,
  post: string,
) {
  return signal(
    id,
    `Vorsignal des Blocksignals ${main}`,
    'distant',
    at(edgeId, distance, dir),
    post,
    { distantFor: main },
  );
}
