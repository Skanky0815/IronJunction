import { pointLoading } from './point-loading';
import type { CargoOrder, GameState } from '../shared/types';
import { checkStockWait, quarryWaiting } from './stock-radio';
import { cargoReason, cargoWaitReason } from './cargo';
import { releaseHeldWagons } from './cargo-finish';
import { reportableWait } from './cargo-stock';
import { settleUnloaded } from './settlement';
import { hasLocomotive } from './engine-guards';
import { emit } from './engine-events';
import { openAt, siteIndustry, siteAt } from './industries';
import { loadingFacility } from './station-loading';
import {
  needsGang,
  gangsFree,
  oldestFirst,
  WAITING_FOR_GANG,
} from './unload-gangs';

export const PARKED_CARGO_DELAY = 300;

function consistOf(s: GameState, o: CargoOrder) {
  return s.consists.find((c) => c.vehicleIds.includes(o.vehicleId));
}

export function parkedForCargo(s: GameState, o: CargoOrder) {
  const c = consistOf(s, o);
  return (
    o.phase === 'pending' &&
    !o.held &&
    !loadingFacility(o.site, s)?.requiresLocomotive &&
    !pointLoading(s, o) &&
    !!c &&
    !c.offstage &&
    !hasLocomotive(s, c) &&
    !cargoReason(s, o)
  );
}

export function readyForWork(s: GameState, o: CargoOrder) {
  return (
    o.parkedAt !== undefined &&
    Math.floor(s.time) - o.parkedAt >= PARKED_CARGO_DELAY &&
    parkedForCargo(s, o) &&
    !cargoWaitReason(s, o)
  );
}

export function waitingForGang(s: GameState, o: CargoOrder) {
  return needsGang(o, s) && readyForWork(s, o);
}

function startParked(s: GameState, o: CargoOrder) {
  o.phase = 'working';
  delete o.parkedAt;
  consistOf(s, o)!.status = 'Ladearbeiten';
  const action = o.operation === 'load' ? 'Beladen' : 'Entladen';
  emit(
    s,
    `Wagen ${s.vehicles[o.vehicleId].number} ${siteAt(o.site, s)} abgestellt: ${action} beginnt.`,
  );
}

function trackParking(s: GameState, o: CargoOrder) {
  if (!parkedForCargo(s, o)) return void delete o.parkedAt;
  o.parkedAt ??= Math.floor(s.time);
}

function startGangWork(s: GameState, ready: CargoOrder[]) {
  for (const o of ready.toSorted(oldestFirst)) {
    if (gangsFree(s, siteIndustry(o.site, s).id) > 0) startParked(s, o);
    else consistOf(s, o)!.status = WAITING_FOR_GANG;
  }
}

function pauseBlocked(s: GameState) {
  for (const o of s.orders) {
    if (o.phase !== 'working' || !needsGang(o, s)) continue;
    if (loadingFacility(o.site, s)?.requiresLocomotive || pointLoading(s, o))
      continue;
    const reason = cargoWaitReason(s, o);
    if (!reason) continue;
    if (o.operation === 'unload') settleUnloaded(s, o);
    o.phase = 'pending';
    o.parkedAt = Math.floor(s.time) - PARKED_CARGO_DELAY;
    consistOf(s, o)!.status = `Ladearbeiten pausiert: ${reason}`;
  }
}

export function tickParkedCargo(s: GameState, dt: number) {
  if (Math.floor(s.time) === Math.floor(s.time - dt)) return;
  releaseHeldWagons(s);
  pauseBlocked(s);
  for (const o of s.orders)
    if (o.phase === 'pending' || o.parkedAt !== undefined) trackParking(s, o);
  for (const o of s.orders) {
    const due =
      o.parkedAt !== undefined &&
      Math.floor(s.time) - o.parkedAt >= PARKED_CARGO_DELAY;
    const active = pointLoading(s, o)
      ? quarryWaiting(s, o)
      : due || o.phase === 'working';
    const reason =
      active && openAt(siteIndustry(o.site, s).loading, s.time)
        ? reportableWait(s, o)
        : null;
    checkStockWait(s, o, active, reason);
  }
  const ready = s.orders.filter((o) => readyForWork(s, o));
  for (const o of ready) if (!needsGang(o, s)) startParked(s, o);
  startGangWork(
    s,
    ready.filter((o) => needsGang(o, s)),
  );
}
