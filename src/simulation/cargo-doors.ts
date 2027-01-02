import { rostockKeys } from '../shared/rostock-tank';
import { oldPost } from '../shared/bay-local-spec';
import { saxonTankKeys } from '../shared/saxon-tanks';
import { nmKeys } from '../shared/saxon-n';
import { a1Keys } from '../shared/saxon-a1';
import { saxA7Keys } from '../shared/saxon-a7';
import { a10Keys } from '../shared/saxon-a10';
import { saxA6Keys } from '../shared/saxon-a6';
import { saxA8Keys } from '../shared/saxon-a8';
import type { CargoOrder, GameState, Vehicle } from '../shared/types';
import { occupiedSection } from './loading-zones';
import { occupancy, vehiclePoses } from './track';
import { wagonClass } from './wagon-classes';

export type CargoDoors = {
  door: number;
  doorSide: number;
  tar?: boolean;
  room?: 1 | -1;
};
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
  'el425',
  'el449',
  'bay310',
  'bay310hoch',
  'bay309',
  'bay309cab',
  'bay313',
  'bay313cab',
  'seg',
  'segcab',
  'sax416',
  'eloqr',
  'eloqrcab',
  'sax447',
  'sax416cab',
  'sax447cab',
  'sax484',
  'sax484cab',
  ...a1Keys,
  'omku',
  ...saxA6Keys,
  ...a10Keys,
  'otmmk',
];
const loadingDoors = [
  ...saxA7Keys,
  'kr',
  'kessel',
  'fischwagen',
  ...saxonTankKeys,
  ...rostockKeys,
  'v',
  'vcab',
  ...saxA8Keys,
  'goe16614',
  'sax322',
  'sax316',
  'sax316gm98',
  'sax316gm00',
  'elMan',
  'mffeg',
  'mffegcab',
  'mffen',
  'mffencab',
  'bay258',
  'bay258cab',
  'bay301',
  'bay301cab',
  'elgm',
  'elgmcab',
  'sax316gm',
  'sax349',
  'sax322cab',
  'sax316cab',
  'sax316gmcab',
  'sax349cab',
  'g',
  'gml',
  'gmlcab',
  'iic13',
  'bierwagen',
  'feld7249',
  'esslingen',
  ...nmKeys,
  'nm276',
  'bayNmi',
  'bayNwl',
  'gk372',
  'pfw',
  'pwpost',
  'pwpostl',
  'wueGep',
  'prPwi99',
  'prPPost86',
  'oldPost',
  'gwl',
  'post',
  'post4u',
];
function hasLoadingDoors(v: Vehicle, o: CargoOrder) {
  const key = wagonClass(v.model)?.key;
  return (
    loadingDoors.includes(key ?? '') ||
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
  o: Pick<CargoOrder, 'site' | 'vehicleId'> &
    Partial<Pick<CargoOrder, 'commodity'>>,
  poses = vehiclePoses(s),
  occupied = occupancy(s),
) {
  const pose = poses.find((p) => p.id === o.vehicleId);
  if (!pose || !stationary(s, o.vehicleId) || !s.network.edges[o.site])
    return null;
  const parts = occupied.filter((p) => p.vehicleId === o.vehicleId);
  const zone = occupiedSection(s.network, o.site, parts, o.commodity);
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
    if (!doorSide) continue;
    const roof =
      o.operation === 'load' &&
      ['kr', ...saxA7Keys].includes(
        wagonClass(s.vehicles[o.vehicleId].model)!.key,
      );
    states.set(o.vehicleId, {
      door: cargoDoorOpening(o),
      ...(s.vehicles[o.vehicleId].model === oldPost.name
        ? { room: o.commodity === 'Post' ? 1 : -1 }
        : {}),
      ...(o.commodity === 'Teer' ? { tar: true } : {}),
      doorSide: roof ? 0 : doorSide,
    });
  }
  return states;
}
