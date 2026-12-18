import { tickTable } from './turntable';
import { dispatchHarbourLoads } from './westhafen-cargo';
import { tickWesthafen } from './westhafen-passenger';
import { reportService } from './service-radio';
import { burnFuel } from './slag-pit';
import { finishSand } from './sand-service';
import { reuseUnloadedWagons } from './economy-assign';
import { tickQuarryLoading } from './quarry-loading';
import { tickShuntPermits } from './shunt-permits';
import { tickPullOuts } from './engine-pull-out';
import { tickShiftVoices } from './shift-voices';
import { tickClosingVoices } from './closing-voices';
import { tickTransfers } from './transfer-run';
import { tickShunting } from './shunting-run';
import { tickUncoupling } from './shunter-uncoupling';
import { joinShunted, splitNow } from './engine-coupling';
import { tickWorkshop, workshopInUse, WORKSHOP_PLACES } from './workshop';
import { completeMaintenance, wearFactor } from './maintenance';
import { tickLedger } from './ledger';
import { tickStamping } from './stamp-deadline';
import type { Consist, GameState, RouteReservation } from '../shared/types';
import { finishCraneJourney } from './crane-service-journey';
import { refillService } from './service-refill';
import { tickLineBlocks } from './line-blocks';
import { inboundEntryOpen } from './line-arrival';
import { atSetRouteEnd, tickJourneys } from './journeys';
import { tickReversals } from './journey-reversal';
import { tickPassenger } from './passenger';
import { tickThrough } from './through';
import { THROUGH_SERVICES } from './train-services';
import { cargoBusy, tickCargo } from './cargo';
import { tickParkedCargo } from './parked-cargo';
import { tickWaitingRadio } from './waiting-radio';
import { freshUnloads, reportCargo, reportUnloadStart } from './cargo-radio';
import { tickEconomy } from './economy';
import { automaticConsist, tickFreight } from './freight';
import { supplyCapacity } from './locomotive-classes';
import { transitions } from './track';
import { accelerationLimit, integrateMotion, speedLimit } from './motion';
import {
  cancelReservation,
  clearance,
  holdReservation,
  pruneReservation,
} from './signalling';
import { doorsHold } from './passenger-doors';
import { emit } from './engine-events';
import { signalEnabled } from './engine-guards';
import { resumeAfterSignal } from './engine-signal-resume';
import { reportSignalHalt, targetName } from './signal-report';
import { arrivalMessage, arrivalStatus, motionStatus } from './engine-status';

export const FIXED_DT = 0.05;
type Motion = ReturnType<typeof integrateMotion>;
function finishService(s: GameState, c: Consist) {
  const v =
    s.vehicles[
      c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive')!
    ];
  const capacity = supplyCapacity(v);
  if (c.service!.kind === 'smokebox') v.smokeboxKg = 0;
  if (c.service!.kind === 'deslag') v.slagKg = 0;
  if (c.service!.kind === 'sand') finishSand(s, v);
  if (c.service!.kind === 'water') v.water = capacity.water;
  if (c.service!.kind === 'repair') v.condition = 100;
  if (c.service!.maintenance) completeMaintenance(v);
  reportService(s, c, v);
  delete c.service;
  c.status = 'Lokdienst abgeschlossen';
}
function tickService(s: GameState, c: Consist, dt: number) {
  refillService(s, c, dt);
  c.service!.remaining = Math.max(0, c.service!.remaining - dt);
  if (c.service!.remaining <= 1e-7) finishService(s, c);
}
function crossesInvalidTransition(s: GameState, c: Consist, distance: number) {
  let boundary = 0,
    invalid = false;
  for (let i = 0; i < c.path.length - 1; i++) {
    boundary += s.network.edges[c.path[i].edgeId].geometry.length;
    if (
      boundary >= c.head - 1e-8 &&
      boundary <= c.head + distance &&
      !transitions(s.network, c.path[i]).some(
        (l) =>
          l.edgeId === c.path[i + 1].edgeId &&
          l.direction === c.path[i + 1].direction,
      )
    )
      invalid = true;
  }
  return invalid;
}
function failSafeStop(s: GameState, c: Consist) {
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  delete c.journey;
  c.status = 'Sicherungshalt';
  holdReservation(s, c);
  emit(
    s,
    'Sicherungshalt: Fahrweg oder Reservierung nicht mehr gültig.',
    'warning',
  );
}
export function wearVehicles(
  s: GameState,
  c: Consist,
  distance: number,
  dt: number,
) {
  for (const id of c.vehicleIds) {
    const v = s.vehicles[id];
    v.mileage += distance / 1000;
    v.operatingHours += dt / 3600;
    if (v.kind !== 'locomotive') continue;
    burnFuel(v, distance * 0.01);
    v.water = Math.max(0, v.water - distance * 0.08);
    v.condition = Math.max(0, v.condition - distance * 0.00001 * wearFactor(v));
  }
}
function arrive(s: GameState, c: Consist, authority: RouteReservation) {
  c.head = c.target!;
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  const continuous = !!c.journey;
  if (authority.released || continuous) cancelReservation(s, c);
  else holdReservation(s, c);
  if (c.stopReason === 'signal' && c.signalWait)
    c.plan = {
      edgeId: c.signalWait.edgeId,
      distance: c.signalWait.distance,
    };
  c.status = arrivalStatus(c, s.network);
  reportArrival(s, c, continuous);
  if (continuous && c.stopReason !== 'signal' && !atSetRouteEnd(s, c))
    finishCraneJourney(s, c);
}
function reportArrival(s: GameState, c: Consist, continuous: boolean) {
  const message = arrivalMessage(c, continuous, s.network);
  const kind = c.stopReason === 'occupied' ? 'info' : 'success';
  const signalId = c.stopReason === 'signal' ? c.signalWait?.signalId : null;
  if (!signalId) return emit(s, message, kind);
  reportSignalHalt(s, c, signalId, targetName(s, c.signalWait));
}
function motionAllowed(s: GameState, c: Consist, motion: Motion) {
  const free = clearance(s, c);
  const invalid = crossesInvalidTransition(s, c, motion.distance);
  const reserved = s.reservations.some(
    (r) => r.consistId === c.id && r.end >= c.target! - 1e-7,
  );
  return !invalid && reserved && motion.distance <= free + 1e-6;
}
function applyMotion(s: GameState, c: Consist, motion: Motion, dt: number) {
  c.head += motion.distance;
  const authority = s.reservations.find((r) => r.consistId === c.id)!;
  pruneReservation(s, c, authority);
  c.speed = motion.speed;
  c.acceleration = motion.acceleration;
  c.status = motionStatus(c, motion.acceleration);
  wearVehicles(s, c, motion.distance, dt);
  if (c.target! - c.head <= 1e-7 && c.speed <= 1e-7) arrive(s, c, authority);
}
function runningOrder(s: GameState, c: Consist) {
  return (
    c.target !== null &&
    !doorsHold(s, c) &&
    s.reservations.some((r) => r.consistId === c.id && r.phase === 'active')
  );
}
function advanceConsist(s: GameState, c: Consist, dt: number) {
  if (c.service) return tickService(s, c, dt);
  if (!runningOrder(s, c)) return;
  const motion = integrateMotion(
    c.speed,
    c.target! - c.head,
    speedLimit(s, c, dt),
    accelerationLimit(s, c),
    dt,
  );
  if (!motionAllowed(s, c, motion)) return failSafeStop(s, c);
  applyMotion(s, c, motion, dt);
}
function waitsForSignal(s: GameState, c: Consist) {
  return (
    !c.journey &&
    !!c.signalWait &&
    c.stopReason === 'signal' &&
    c.target === null &&
    !c.service &&
    !cargoBusy(s, c) &&
    !automaticConsist(s, c) &&
    signalEnabled(s, c.signalWait.signalId, c.id)
  );
}
function advanceFleet(s: GameState, dt: number) {
  let released: Consist | undefined;
  for (const c of s.consists) {
    const full =
      c.service?.kind === 'repair' && workshopInUse(s) === WORKSHOP_PLACES;
    advanceConsist(s, c, dt);
    if (full && !c.service) released = c;
  }
  return released;
}

function tickCargoWork(s: GameState, dt: number) {
  tickParkedCargo(s, dt);
  const fresh = freshUnloads(s);
  reportCargo(s, tickCargo(s, dt));
  reportUnloadStart(
    s,
    fresh.filter((o) => o.remaining < o.duration),
  );
}
function tickTrains(s: GameState, dt: number) {
  if (s.westhafenRuns) for (const run of s.westhafenRuns) tickWesthafen(s, run);
  tickPassenger(s, dt);
  for (const service of THROUGH_SERVICES) tickThrough(s, service, dt);
}
export function tick(s: GameState, dt = FIXED_DT) {
  if (s.paused) return;
  s.time += dt;
  tickTable(s, dt);
  for (const message of tickLineBlocks(s, dt, inboundEntryOpen))
    emit(s, message, 'success');
  tickCargoWork(s, dt);
  const released = advanceFleet(s, dt);
  tickShuntPermits(s);
  if (s.interlockingMode === 'automatic')
    for (const c of s.consists)
      if (waitsForSignal(s, c)) resumeAfterSignal(s, c);
  tickReversals(s);
  tickJourneys(s);
  tickPullOuts(s);
  tickFreight(s, dt);
  tickTrains(s, dt);
  tickEconomy(s, dt);
  tickShiftVoices(s, dt);
  tickClosingVoices(s, dt);
  tickWaitingRadio(s, dt);
  tickLedger(s, dt);
  tickStamping(s);
  tickWorkshop(s, released);
  tickQuarryLoading(s, dt);
  tickUncoupling(s, dt, { split: splitNow, join: joinShunted });
  tickShunting(s);
  dispatchHarbourLoads(s);
  reuseUnloadedWagons(s);
  tickTransfers(s);
}
