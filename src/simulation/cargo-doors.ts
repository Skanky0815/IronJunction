import type { CargoOrder, GameState, Vehicle } from '../shared/types';
import { occupiedSection } from './loading-zones';
import { occupancy, vehiclePoses } from './track';
import { wagonClass } from './wagon-classes';

export type CargoDoors = { door: number; doorSide: number };
export const CARGO_DOOR_SECONDS = 3;
export const CLOSED_CARGO_DOORS: CargoDoors = { door: 0, doorSide: 0 };

export function cargoDoorOpening(o: CargoOrder) {
  const t = Math.max(
    0,
    Math.min(
      1,
      (o.duration - o.remaining) / CARGO_DOOR_SECONDS,
      o.remaining / CARGO_DOOR_SECONDS,
    ),
  );
  return t * t * (3 - 2 * t);
}

const unloadOnly = [
  'bay310',
  'bay310hoch',
  'bay309',
  'bay309cab',
  'bay313',
  'bay313cab',
  'omk',
  'omku',
  'ommk',
  'otmmk',
];
function hasLoadingDoors(v: Vehicle, o: CargoOrder) {
  const key = wagonClass(v.model)?.key;
  return (
    [
      'g',
      'gml',
      'gmlcab',
      'iic13',
      'bierwagen',
      'esslingen',
      'nm',
      'pfw',
      'pwpost',
      'pwpostl',
      'wueGep',
      'prPwi99',
      'prPPost86',
      'gwl',
      'post',
      'post4u',
    ].includes(key ?? '') ||
    (unloadOnly.includes(key ?? '') && o.operation === 'unload')
  );
}

function stationary(s: GameState, vehicleId: string) {
  const c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  return (
    c &&
    !c.offstage &&
    c.speed === 0 &&
    c.target === null &&
    !c.service &&
    !s.reservations.some((r) => r.consistId === c.id)
  );
}

export function loadingDoorSide(
  s: GameState,
  o: Pick<CargoOrder, 'site' | 'vehicleId'>,
  poses = vehiclePoses(s),
  occupied = occupancy(s),
) {
  const pose = poses.find((p) => p.id === o.vehicleId);
  if (!pose || !stationary(s, o.vehicleId) || !s.network.edges[o.site])
    return null;
  const parts = occupied.filter((p) => p.vehicleId === o.vehicleId);
  const zone = occupiedSection(s.network, o.site, parts);
  if (!zone?.side) return null;
  return zone.side * pose.direction * s.vehicles[o.vehicleId].facing;
}

export function cargoDoorStates(s: GameState): Map<string, CargoDoors> {
  const states = new Map<string, CargoDoors>();
  const working = s.orders.filter(
    (o) => o.phase === 'working' && hasLoadingDoors(s.vehicles[o.vehicleId], o),
  );
  if (!working.length) return states;
  const poses = vehiclePoses(s),
    occupied = occupancy(s);
  for (const o of working) {
    const doorSide = loadingDoorSide(s, o, poses, occupied);
    if (doorSide)
      states.set(o.vehicleId, { door: cargoDoorOpening(o), doorSide });
  }
  return states;
}
