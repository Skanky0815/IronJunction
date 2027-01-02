import { finishDistrictService } from './district-duty';
import { rollingRoom, continueExit } from './rolling-exit';
import { tickCabSystems } from './cab-motion';
import { arriveCab, tickCabRadio } from './cab-radio';
import { workshopPlaces } from './level-depot';
import { tickProgram } from './service-program';
import { tickTable } from './turntable';
import { dispatchLocalLoads } from './local-delivery';
import { reportApproach } from './cab-distance';
import { judgePassing, judgeSpeed } from './cab-violations';
import { extendRolling } from './cab-rolling';
import { cabAcceleration, parkCab } from './cab';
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
import { tickLineEngines } from './line-engine';
import { tickShunting } from './shunting-run';
import { tickUncoupling } from './shunter-uncoupling';
import { joinShunted, splitNow } from './engine-coupling';
import { applyCommand } from './engine';
import { tickWorkshop, workshopInUse } from './workshop';
import { completeMaintenance, tractionUse, wearFactor } from './maintenance';
import { tickLedger } from './ledger';
import { tickStamping } from './stamp-deadline';
import type { Consist, GameState, RouteReservation } from '../shared/types';
import { finishCraneJourney } from './crane-service-journey';
import {
  contactAhead,
  judgeImpact,
  warnImpact,
  type Obstacle,
} from './cab-impact';
import {
  judgeCylinders,
  judgeLocomotives,
  mendAfter,
} from './locomotive-damage';
import { working } from './locomotive-condition';
import { refillService } from './service-refill';
import { tickLineBlocks } from './line-blocks';
import { inboundEntryOpen } from './line-arrival';
import { atSetRouteEnd, tickJourneys } from './journeys';
import { tickReversals } from './journey-reversal';
import { cargoBusy, tickCargo } from './cargo';
import { tickParkedCargo } from './parked-cargo';
import { tickWaitingRadio } from './waiting-radio';
import { freshUnloads, reportCargo, reportUnloadStart } from './cargo-radio';
import { tickEconomy } from './economy';
import { automaticConsist } from './freight';
import { supplyCapacity } from './locomotive-classes';
import { transitions } from './track';
import {
  accelerationLimit,
  integrateMotion,
  speedLimit,
  unguardedMotion,
} from './motion';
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
  mendAfter(v, c.service!.kind);
  if (c.service!.maintenance) completeMaintenance(v);
  finishDistrictService(s, v, c.service!.kind);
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
  if (c.cab) {
    delete c.cab.request;
    delete c.cab.rolling;
    delete c.cab.mapTarget;
    c.cab.throttle = 0;
    c.cab.brake = 100;
  }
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
    if (!working(v) || v.loan) continue;
    const use = tractionUse(distance);
    burnFuel(v, use.fuel);
    v.water = Math.max(0, v.water - use.water);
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
  if (continuous && atSetRouteEnd(s, c)) {
    c.status = 'Zwischenhalt. Fahrziel bleibt vorgemerkt.';
    emit(s, c.status);
    return;
  }
  reportArrival(s, c, continuous);
  if (c.cab) arriveCab(s, c);
  if (continuous && c.stopReason !== 'signal') finishCraneJourney(s, c);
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
  if (c.cab) reportApproach(s, c, motion.distance);
  judgePassing(s, c, motion.distance);
  c.head += motion.distance;
  const authority = s.reservations.find((r) => r.consistId === c.id)!;
  pruneReservation(s, c, authority);
  c.speed = motion.speed;
  judgeSpeed(s, c);
  c.acceleration = motion.acceleration;
  c.status = motionStatus(c, motion.acceleration);
  wearVehicles(s, c, motion.distance, dt);
  judgeCylinders(s, c, motion.distance);
  judgeLocomotives(s, c, motion.distance);
  if (c.target! - c.head <= 1e-7 && c.speed <= 1e-7) arrive(s, c, authority);
}
function runningOrder(s: GameState, c: Consist) {
  return (
    c.target !== null &&
    !doorsHold(s, c) &&
    s.reservations.some((r) => r.consistId === c.id && r.phase === 'active')
  );
}
function advanceToContact(
  s: GameState,
  c: Consist,
  obstacle: Obstacle,
  acceleration: number,
  dt: number,
) {
  const left = c.target! - c.head;
  const limit = speedLimit(s, c, dt);
  const motion = unguardedMotion(c.speed, left, limit, acceleration, dt);
  const impact = motion.distance >= left - 1e-9 ? motion.speed : 0;
  if (impact) motion.speed = 0;
  if (!motionAllowed(s, c, motion)) return failSafeStop(s, c);
  applyMotion(s, c, motion, dt);
  if (impact) return judgeImpact(s, c, obstacle, impact);
  parkIfIdle(s, c, motion);
}
function advanceConsist(s: GameState, c: Consist, dt: number) {
  if (c.service) return tickService(s, c, dt);
  if (!runningOrder(s, c)) return;
  if (c.cab && !c.speed && !c.cab.throttle) return;
  const acceleration = cabAcceleration(s, c, accelerationLimit(s, c));
  if (c.cab && !c.speed && acceleration <= 0) return;
  if (c.cab?.rolling) extendRolling(s, c);
  warnImpact(s, c);
  const contact = contactAhead(s, c);
  if (contact) return advanceToContact(s, c, contact, acceleration, dt);
  const left = c.target! - c.head;
  const room = rollingRoom(s, c);
  const motion = integrateMotion(
    c.speed,
    left + room,
    speedLimit(s, c, dt),
    acceleration,
    dt,
  );
  const crossing = room > 0 && motion.distance >= left - 1e-7;
  if (crossing) motion.distance = left;
  if (!motionAllowed(s, c, motion)) return failSafeStop(s, c);
  applyMotion(s, c, motion, dt);
  if (crossing && c.target !== null) return crossExit(s, c, motion);
  parkIfIdle(s, c, motion);
}
function crossExit(s: GameState, c: Consist, motion: Motion) {
  const authority = s.reservations.find((r) => r.consistId === c.id)!;
  arrive(s, c, authority);
  return continueExit(s, c, motion.speed);
}
function parkIfIdle(s: GameState, c: Consist, motion: Motion) {
  if (
    c.cab &&
    !c.cab.request &&
    c.speed === 0 &&
    c.target !== null &&
    !c.cab.throttle &&
    motion.acceleration < 0
  )
    parkCab(s, c);
}
function waitsForSignal(s: GameState, c: Consist) {
  return (
    !c.cab &&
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
  const exits: (() => void)[] = [];
  for (const c of s.consists) {
    const full =
      c.service?.kind === 'repair' && workshopInUse(s) === workshopPlaces(s);
    if (c.cab) {
      tickCabRadio(s, c);
      tickCabSystems(s, c, dt);
    }
    const exit = advanceConsist(s, c, dt);
    if (exit) exits.push(exit);
    if (full && !c.service) released = c;
  }
  return { released, exits };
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
function tickShunter(s: GameState, dt: number) {
  tickUncoupling(s, dt, {
    split: splitNow,
    join: joinShunted,
    drive: applyCommand,
  });
}

export function tick(s: GameState, dt = FIXED_DT) {
  if (s.paused) return;
  s.time += dt;
  tickTable(s, dt);
  for (const message of tickLineBlocks(s, dt, inboundEntryOpen))
    emit(s, message, 'success');
  tickCargoWork(s, dt);
  const { released, exits } = advanceFleet(s, dt);
  tickShuntPermits(s);
  resumeTrains(s);
  tickReversals(s);
  tickJourneys(s);
  tickPullOuts(s);
  tickProgram(s, dt);
  for (const exit of exits) exit();
  tickEconomy(s, dt);
  tickShiftVoices(s, dt);
  tickClosingVoices(s, dt);
  tickWaitingRadio(s, dt);
  tickLedger(s, dt);
  tickStamping(s);
  tickWorkshop(s, released);
  tickQuarryLoading(s, dt);
  tickShunter(s, dt);
  tickShunting(s);
  dispatchLocalLoads(s);
  reuseUnloadedWagons(s);
  tickTransfers(s);
  tickLineEngines(s);
}

function resumeTrains(s: GameState) {
  if (s.interlockingMode === 'automatic')
    for (const c of s.consists)
      if (waitsForSignal(s, c)) resumeAfterSignal(s, c);
}
