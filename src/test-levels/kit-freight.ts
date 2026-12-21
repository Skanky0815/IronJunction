import type { FreightTraffic, Network } from '../shared/types';
import { createWorld } from '../simulation/world';
import { freightBaggage } from '../simulation/freight-fleet';
import { serviceLocomotive, serviceLines } from '../simulation/train-services';
import { stationHalt } from '../simulation/station-arrival';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { networkSubset } from './kit-subset';
import { levelState, parked } from './kit';

function turnNetwork(source: Network) {
  const network = networkSubset(source, [
    'lead',
    'west',
    'ab',
    'g1w',
    'g1x',
    'g1',
    'g0',
    'g1e',
    'cd2',
    'de',
    'ef',
    'east',
    'approachEast',
  ]);
  network.portals = source.portals;
  network.lines = source.lines;
  network.stations = [
    {
      id: 'umfahrprobe',
      name: 'Umfahrprobe',
      trackIds: ['g1', 'g0'],
      freightTrackIds: ['g1'],
    },
  ];
  return network;
}

function turnTraffic(locomotiveId: string): FreightTraffic {
  return {
    stationId: 'umfahrprobe',
    collectionOrigin: 'lindenau',
    phase: 'pwClearingWest',
    consistId: 'uebergabe',
    locomotiveId,
    pwTurnPurpose: 'waiting',
    pwTurnTracks: { holding: 'g1', bypass: 'g0' },
    enabled: false,
    interval: 1800,
    nextDue: 28800,
    availableAt: 28800,
    visit: 1,
    incomingIds: [],
    brakemen: [],
    wagons: [],
    history: [],
    cooldown: 0,
    waitReason: '',
  };
}

export function freightPwTurnState() {
  const source = createWorld(),
    network = turnNetwork(source.network);
  const locomotive = serviceLocomotive(source.vehicles, serviceLines.freight),
    pw = freightBaggage(source);
  const stop = stationHalt(network, 'g1', 1);
  const s = levelState(
    network,
    [locomotive, pw],
    [
      parked(
        'uebergabe',
        [locomotive.id],
        'g1',
        stop.distance - pw.length,
        'Pw abgekuppelt · Lok muss westwärts umfahren',
      ),
      parked(
        'dienst-pw',
        [pw.id],
        'g1',
        stop.distance,
        'Pw gesichert abgestellt',
      ),
    ],
  );
  s.blockPosts = source.blockPosts;
  s.freight = { ...turnTraffic(locomotive.id), stop };
  return s;
}

export function freightBrakemanState() {
  const s = freightPwTurnState(),
    f = s.freight!;
  const wagon = wagonVehicle(
    wagonClasses.find((c) => c.key === 'omk')!,
    {
      id: 'bremser-omk',
      number: 'Omk · offene Bremserbühne',
      owner: 'Streckendienst Lindenau',
    },
  );
  s.vehicles[wagon.id] = wagon;
  s.consists = [
    {
      ...s.consists[0],
      head: f.stop!.distance,
      vehicleIds: [f.locomotiveId, freightBaggage(s).id, wagon.id],
      movementMode: 'train',
      train: { category: 'Üb', number: 44002 },
    },
  ];
  f.phase = 'waiting';
  f.brakemen = [freightBaggage(s).id, wagon.id];
  delete f.pwTurnPurpose;
  delete f.pwTurnTracks;
  return s;
}
