import type { GameState, PassengerTraffic, Vehicle } from '../shared/types';
import { passengerFleet } from './world-fleet';
import { offstageAt } from './portals';
import { serviceEntry } from './service-portals';
import { availablePlatform, platformTracks } from './train-goals';

export const CROSSING_TIMES = [10.25 * 3600, 16.25 * 3600];
export const counterId = (id: string) => `${id}-kreuzung`;
export function nextCrossingDue(time: number) {
  const day = Math.floor(time / 86400) * 86400;
  return (
    CROSSING_TIMES.map((t) => t + day).find((t) => t > time + 1e-7) ??
    day + 86400 + CROSSING_TIMES[0]
  );
}
export function counterTrainNumber(due: number) {
  return due % 86400 < 13 * 3600 ? 1901 : 1903;
}
export function counterFleet(
  base: Record<string, Vehicle>,
  loco: Vehicle,
  seed?: number,
) {
  const id = counterId(loco.id);
  return {
    ...counterWagons(base, seed),
    [id]: { ...loco, id, number: `${loco.number} · Gegenzug` },
  };
}
export function counterWagons(base: Record<string, Vehicle>, seed?: number) {
  return Object.fromEntries(
    Object.values(passengerFleet(base, seed)).map((v) => {
      const id = counterId(v.id);
      return [id, { ...v, id, number: `${v.number} · Gegenzug` }];
    }),
  );
}

export function configureCounterPassenger(s: GameState) {
  const p = s.passenger!;
  if (s.counterPassenger) {
    s.counterPassenger.enabled = p.enabled;
    return;
  }
  const fleet = counterFleet(s.vehicles, s.vehicles[p.locomotiveId], s.seed);
  Object.assign(s.vehicles, fleet);
  const locomotiveId = counterId(p.locomotiveId),
    consistId = 'personenzug-kreuzung';
  s.counterPassenger = {
    ...p,
    locomotiveId,
    consistId,
    direction: 'eastbound',
    nextDue: nextCrossingDue(s.time),
  };
  const order = s.consists.find((c) => c.id === p.consistId)!.vehicleIds;
  s.consists.push({
    id: consistId,
    ...offstageAt(serviceEntry(s.network, 'passenger', 'east')),
    movementMode: 'train',
    vehicleIds: order.map(counterId),
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Kreuzungspersonenzug',
  });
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

export function recordCrossingPartner(s: GameState, p: PassengerTraffic) {
  const other =
    p.consistId === s.counterPassenger?.consistId
      ? s.passenger
      : s.counterPassenger;
  delete p.crossingPartnerVisit;
  const slot = CROSSING_TIMES.some(
    (t) => Math.abs((p.nextDue % 86400) - t) < 0.1,
  );
  if (other && (p.consistId === s.counterPassenger?.consistId || slot))
    p.crossingPartnerVisit =
      other.visit + (other.phase === 'scheduled' ? 1 : 0);
}
export function crossingWait(s: GameState, p: PassengerTraffic) {
  const other =
    p.consistId === s.counterPassenger?.consistId
      ? s.passenger
      : s.counterPassenger;
  if (
    !other ||
    p.crossingPartnerVisit === undefined ||
    (!other.enabled && other.phase === 'scheduled')
  )
    return false;
  const waiting = other.stops < p.crossingPartnerVisit;
  if (waiting)
    p.waitReason =
      'Wartet auf den entgegenkommenden Personenzug zur Zugkreuzung.';
  return waiting;
}
