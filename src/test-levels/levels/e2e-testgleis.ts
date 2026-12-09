import { bufferStop } from '../../simulation/world-stop-markers';
import { falkenriedFleet, levelState, parked } from '../kit';
import { TOE, testgleisTracks } from '../testgleis-track';
import type { TestLevel } from '../kit';
import type {
  Network,
  Signal,
  StopMarker,
  TrackPosition,
} from '../../shared/types';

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
  extras: Partial<Signal> = {},
): Signal {
  return {
    id,
    name,
    kind,
    position,
    interlockingId: 'Tw',
    enabled: true,
    ...extras,
  };
}

function signals(network: Network): Signal[] {
  const fouling = network.turnouts[0].fouling + 3;
  return [
    signal('Va', 'Vorsignal zu A', 'distant', at('zufahrt', 20, 1), {
      distantFor: 'A',
    }),
    signal('A', 'Einfahrt Testgleis', 'semaphore', at('zufahrt', TOE - 40, 1), {
      arms: 2,
    }),
    signal('N1', 'Ausfahrt Gleis 1', 'semaphore', at('gleis1', fouling, -1), {
      arms: 1,
    }),
    signal(
      'Sp2',
      'Gleis 2 · Rangieren West',
      'ground',
      at('gleis2', fouling, -1),
    ),
  ];
}

function board(
  id: string,
  kind: StopMarker['kind'],
  name: string,
  position: TrackPosition,
): StopMarker {
  return { id, kind, name, board: true, position, platform: false };
}

function markers(network: Network): StopMarker[] {
  return [
    board('H-Gl1', 'stop', 'Halttafel Gleis 1 Ost', at('gleis1ost', 60, 1)),
    board(
      'Ra',
      'shuntLimit',
      'Rangierhalttafel Zufahrt',
      at('zufahrt', 40, -1),
    ),
    bufferStop(network, 'zufahrt', 'Prellbock Zufahrt'),
    bufferStop(network, 'gleis1ost', 'Prellbock Gleis 1'),
    bufferStop(network, 'gleis2', 'Prellbock Gleis 2'),
    bufferStop(network, 'gleis3', 'Prellbock Gleis 3'),
  ];
}

function equip(network: Network) {
  network.signals = signals(network);
  network.stopMarkers = markers(network);
  return network;
}

export function testgleisState() {
  const fleet = falkenriedFleet();
  const wagons = ['wagen-01', 'wagen-02', 'wagen-03'];
  return levelState(
    equip(testgleisTracks()),
    [fleet['lok-01'], ...wagons.map((id) => fleet[id])],
    [
      parked('t3', ['lok-01'], 'zufahrt', 60, 'Bereit'),
      parked('wagen', wagons, 'gleis2', 260, 'Abgestellt'),
    ],
  );
}

export const level: TestLevel = {
  id: 'e2e-testgleis',
  title: { name: 'Testgleis', kind: 'Weiche · Signale · Stellwerk' },
  build: testgleisState,
};
