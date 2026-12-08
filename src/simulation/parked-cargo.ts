import type { CargoOrder, GameState } from '../shared/types';
import { cargoReason, cargoWaitReason } from './cargo';
import { powered } from './engine-guards';
import { emit } from './engine-events';
import { siteLabel } from './industries';
import { loadingFacility } from './station-loading';

export const PARKED_CARGO_DELAY = 300;

function consistOf(s: GameState, o: CargoOrder) {
  return s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
}

export function parkedForCargo(s: GameState, o: CargoOrder) {
  const c = consistOf(s, o);
  return (
    o.phase === 'pending' &&
    !loadingFacility(o.site)?.requiresLocomotive &&
    !!c &&
    !c.offstage &&
    !powered(s, c) &&
    !cargoReason(s, o)
  );
}

function startParked(s: GameState, o: CargoOrder) {
  o.phase = 'working';
  delete o.parkedAt;
  consistOf(s, o)!.status = 'Ladearbeiten';
  const action = o.operation === 'load' ? 'Beladen' : 'Entladen';
  emit(
    s,
    `Wagen ${s.vehicles[o.vehicleId].number} am ${siteLabel(o.site)} abgestellt: ${action} beginnt.`,
  );
}

function checkParked(s: GameState, o: CargoOrder) {
  if (!parkedForCargo(s, o)) return void delete o.parkedAt;
  o.parkedAt ??= Math.floor(s.time);
  if (Math.floor(s.time) - o.parkedAt < PARKED_CARGO_DELAY) return;
  if (!cargoWaitReason(s, o)) startParked(s, o);
}

export function tickParkedCargo(s: GameState, dt: number) {
  if (Math.floor(s.time) === Math.floor(s.time - dt)) return;
  for (const o of s.orders)
    if (o.phase === 'pending' || o.parkedAt !== undefined) checkParked(s, o);
}
