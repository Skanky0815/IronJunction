import { SHED_STAND_TRACKS, workshopPlaces } from './level-depot';
import type { Consist, GameState } from '../shared/types';
import { applyCommand } from './engine';
import { driverCall, radio, voiced } from './radio';
import { emit } from './engine-events';
import { canService, inDepot } from './service';

export const WORKSHOP_PLACES = SHED_STAND_TRACKS.length;

function consistOf(s: GameState, vehicleId: string) {
  return s.consists.find((c) => c.vehicleIds.includes(vehicleId));
}

export function workshopInUse(s: GameState) {
  return s.consists.filter((c) => c.service?.kind === 'repair').length;
}

export function atWorkshop(s: GameState, vehicleId: string) {
  const c = consistOf(s, vehicleId);
  return (
    !!c &&
    !c.offstage &&
    c.vehicleIds.length === 1 &&
    c.speed === 0 &&
    c.target === null &&
    inDepot(s, c)
  );
}

function ahead(s: GameState, vehicleId: string) {
  const queue = s.workshop.queue;
  const index = queue.indexOf(vehicleId);
  const before = index < 0 ? queue : queue.slice(0, index);
  return before.filter((id) => atWorkshop(s, id));
}

export function workshopPlace(s: GameState, vehicleId: string) {
  return s.workshop.queue.indexOf(vehicleId) + 1;
}

export function waitForWorkshop(s: GameState, c: Consist) {
  const id = c.vehicleIds[0];
  if (workshopInUse(s) < workshopPlaces(s) && !ahead(s, id).length) {
    s.workshop.queue = s.workshop.queue.filter((x) => x !== id);
    return false;
  }
  if (!s.workshop.queue.includes(id)) s.workshop.queue.push(id);
  const status = `Wartet auf Werkstatt · Platz ${workshopPlace(s, id)}`;
  if (c.status !== status)
    emit(s, `Werkstatt belegt. ${s.vehicles[id].number}: ${status}.`);
  c.status = status;
  return true;
}

function startWaitingRepair(s: GameState, next: Consist) {
  applyCommand(
    s,
    { type: 'service', consistId: next.id, kind: 'repair' },
    true,
  );
  if (next.service?.kind === 'repair')
    radio(
      s,
      voiced(driverCall(s, next), 'workshop-start', {}),
      'Wartezeit vorbei. Reparatur beginnt.',
    );
}

export function tickWorkshop(s: GameState, released?: Consist) {
  const queue = s.workshop.queue.filter((id) => atWorkshop(s, id));
  s.workshop.queue = queue;
  if (workshopInUse(s) >= workshopPlaces(s)) return;
  const next = queue
    .map((id) => consistOf(s, id)!)
    .find((c) => !canService(s, c, 'repair'));
  if (next) startWaitingRepair(s, next);
  if (
    released &&
    !s.workshop.queue.length &&
    workshopInUse(s) < workshopPlaces(s)
  )
    radio(
      s,
      voiced(driverCall(s, released), 'workshop-free', {}),
      'In der Werkstatt ist wieder Platz.',
      'success',
    );
}
