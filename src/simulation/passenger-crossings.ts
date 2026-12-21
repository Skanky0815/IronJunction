import { counterPlan, nextCrossingDue } from './counter-plan';
import { consistLength } from './track';
import { addServiceFleet } from './service-stock';
import { crossingServices } from '../levels/network/line-slots';
import { startDirection } from './level-services';
import type {
  GameState,
  PassengerTraffic,
  Vehicle,
  Consist,
} from '../shared/types';
import { passengerStock } from './world-fleet';
import { offstageAt, travelOf } from './portals';
import { serviceEntry, serviceExit } from './service-portals';
import { availablePlatform, platformTracks } from './train-goals';

export { nextCrossingDue, counterTrainNumber } from './counter-plan';
export const CROSSING_TIMES = crossingServices.map((job) => job.at);
export const counterId = (id: string) => `${id}-kreuzung`;
export function counterFleet(s: GameState, loco: Vehicle) {
  return { ...counterWagons(s), [counterId(loco.id)]: counterVehicle(loco) };
}
export function counterVehicle(v: Vehicle) {
  return {
    ...structuredClone(v),
    id: counterId(v.id),
    number: v.number + ' · Gegenzug',
  };
}
export function duplicateCoaches(fleet: Record<string, Vehicle>) {
  return Object.fromEntries(
    Object.values(fleet).map((v) => [counterId(v.id), counterVehicle(v)]),
  );
}
export function counterWagons(s: GameState) {
  return duplicateCoaches(passengerStock(s));
}

function copyFleet(s: GameState, source: Consist) {
  if (new Set(source.vehicleIds).size !== source.vehicleIds.length)
    throw Error('Doppelte Fahrzeuge im Gegenzug.');
  const [engine, ...cars] = source.vehicleIds.map((key) =>
    counterVehicle(s.vehicles[key]),
  );
  return addServiceFleet(
    s,
    engine,
    Object.fromEntries(cars.map((v) => [v.id, v])),
  );
}
export function createCounter(s: GameState, source: Consist) {
  const plan = counterPlan(s);
  if (!plan) return;
  const id = counterId(source.id);
  if (s.consists.some((c) => c.id === id))
    throw Error('Gegenzug bereits vorhanden.');
  const direction = startDirection(s, 'passenger', true);
  const portal = plan.platform
    ? serviceExit(s.network, 'passenger', plan.platform.exit)
    : serviceEntry(s.network, 'passenger', travelOf(direction));
  const position = offstageAt(portal, consistLength(s, source));
  const nextDue = nextCrossingDue(s.time, s);
  const vehicleIds = copyFleet(s, source);
  const train: Consist = {
    id,
    ...position,
    vehicleIds,
    movementMode: 'train',
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Kreuzungspersonenzug',
  };
  s.consists.push(train);
  return { train, direction, nextDue, portal };
}

export function configureCounterPassenger(s: GameState) {
  const p = s.passenger!;
  if (s.counterPassenger) {
    s.counterPassenger.enabled = p.enabled;
    return;
  }
  const source = s.consists.find((c) => c.id === p.consistId)!;
  const created = createCounter(s, source);
  if (!created) return;
  const { train, direction, nextDue } = created;
  s.counterPassenger = {
    ...structuredClone(p),
    locomotiveId: train.vehicleIds[0],
    consistId: train.id,
    direction,
    nextDue,
  };
}
const RUN_AROUND = [
  'scheduled',
  'requested',
  'approaching',
  'atSignal',
  'arriving',
  'clearingWest',
  'returnEast',
];

export function passengerPlatform(s: GameState, p: PassengerTraffic) {
  const c = s.consists.find((x) => x.id === p.consistId)!;
  const avoid = RUN_AROUND.includes(s.freight?.phase ?? '')
    ? platformTracks(s.network, 1)[1]
    : undefined;
  return availablePlatform(s, c, 'passenger', p.direction, avoid);
}

export function passengerTrack(s: GameState, p: PassengerTraffic) {
  const tracks = platformTracks(
    s.network,
    p.direction === 'eastbound' ? 1 : -1,
  );
  if (
    p.stop &&
    ['boarding', 'departing', 'arriving'].includes(p.phase) &&
    tracks.includes(p.stop.edgeId)
  )
    return p.stop.edgeId;
  if (s.interlockingMode === 'automatic') {
    const chosen = passengerPlatform(s, p);
    if (chosen) return chosen.position.edgeId;
    return tracks[p.direction === 'eastbound' ? 0 : 1] ?? tracks[0];
  }
  return (
    tracks[p.consistId === s.counterPassenger?.consistId ? 1 : 0] ?? tracks[0]
  );
}
