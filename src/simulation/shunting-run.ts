import { pointStep } from './point-loading';
import { inDepot } from './service';
import { overSlagPit } from './slag-pit';
import { refreshDispatch } from './shunting-dispatch';
import { cargoStep } from './station-loading';
import { checkShuntingCargo } from './shunting-cargo';
import { reportParked } from './cargo-park-radio';
import {
  checkZoneCargo,
  zoneCargoSite,
  zoneGoal,
  zoneOrdersPlaced,
  zoneWagons,
} from './shunting-zone-cargo';
import type { CargoStep } from '../shared/shunting-types';
import {
  serviceCommand,
  serviceProgress,
  serviceStep,
} from './shunting-service';
import type {
  Command,
  Consist,
  GameState,
  ShuntStep,
  ShuntingOrder,
} from '../shared/types';
import { couplerPoints } from './couplers';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import { driverCall, radio, voiced } from './radio';
import {
  finalGoal,
  reportShuntingStart,
  reportShuntHold,
} from './shunting-voice';
import { locomotiveConsist } from './shunting-plan';
import { locate, vehiclePoses } from './track';
import { reportRefusedPoints } from './switch-radio';

type Check = 'done' | 'interrupted' | { wait: string };

export function attempt(s: GameState, command: Command) {
  const events = s.events,
    nextId = s.nextId;
  s.events = [...events];
  applyCommand(s, command);
  const warning =
    s.nextId > nextId && s.events.at(-1)?.kind === 'warning'
      ? s.events.at(-1)!.message
      : null;
  if (warning) {
    s.events = events;
    s.nextId = nextId;
  }
  return warning;
}

function moving(c: Consist) {
  return (
    !!c.journey ||
    c.target !== null ||
    c.speed > 0 ||
    !!c.reverseGoal ||
    !!c.pullOut
  );
}

function shunt(s: GameState, c: Consist) {
  if (c.movementMode === 'shunt') return null;
  return attempt(s, { type: 'movementMode', consistId: c.id, mode: 'shunt' });
}

function drive(s: GameState, c: Consist, edgeId: string, distance: number) {
  return (
    shunt(s, c) ??
    attempt(s, { type: 'driveTo', consistId: c.id, edgeId, distance })
  );
}

function group(s: GameState, wagonIds: string[]) {
  const g = s.consists.find((c) => c.vehicleIds.includes(wagonIds[0]));
  return g && wagonIds.every((id) => g.vehicleIds.includes(id)) ? g : null;
}

function couplePoint(s: GameState, c: Consist, other: Consist) {
  return couplerPoints(s).find(
    (p) =>
      p.kind === 'couple' &&
      p.consistIds.includes(c.id) &&
      p.consistIds.includes(other.id),
  );
}

const SPLIT_GROUP = 'Wagengruppe steht nicht mehr beisammen.';

function approach(s: GameState, c: Consist, wagonIds: string[]) {
  const g = group(s, wagonIds);
  if (!g) return SPLIT_GROUP;
  const point = couplePoint(s, c, g);
  if (point) return attempt(s, point.command);
  const pose = vehiclePoses(s).find((p) => p.id === wagonIds[0])!;
  return drive(s, c, pose.edgeId, pose.distance);
}

function stepGoal(s: GameState, step: ShuntStep) {
  if (step.kind === 'drive') return step;
  if (step.kind !== 'couple') return null;
  return vehiclePoses(s).find((p) => p.id === step.wagonIds[0]) ?? null;
}

function splitAt(c: Consist, wagonIds: string[]) {
  const ids = c.vehicleIds,
    k = wagonIds.length;
  if (ids.slice(0, k).every((id) => wagonIds.includes(id))) return k;
  if (ids.slice(-k).every((id) => wagonIds.includes(id))) return ids.length - k;
  return null;
}

function detach(s: GameState, c: Consist, wagonIds: string[]) {
  const after = splitAt(c, wagonIds);
  if (after === null || after === c.vehicleIds.length)
    return 'Abzustellende Wagen stehen nicht am Ende des Verbands.';
  return attempt(s, { type: 'split', consistId: c.id, after });
}

function begin(s: GameState, c: Consist, step: ShuntStep, loco: string) {
  if (
    step.kind === 'smokebox' &&
    !s.vehicles[loco].smokeboxKg &&
    inDepot(s, c, step.craneId)
  )
    return null;
  if (
    step.kind === 'deslag' &&
    !s.vehicles[loco].slagKg &&
    overSlagPit(s, c, step.craneId)
  )
    return null;
  if (serviceStep(step))
    return shunt(s, c) ?? attempt(s, serviceCommand(step, loco));
  if (cargoStep(step) && parkWagons(s, step))
    return shunt(s, c) ?? beginZoneCargo(s, c, step);
  if (cargoStep(step))
    return (
      shunt(s, c) ?? attempt(s, { type: 'stationCargo', consistId: c.id, step })
    );
  if (step.kind === 'drive') return drive(s, c, step.edgeId, step.distance);
  if (step.kind === 'pullOut')
    return (
      shunt(s, c) ??
      attempt(s, { type: 'pullOut', consistId: c.id, signalId: step.signalId })
    );
  if (step.kind === 'couple') return approach(s, c, step.wagonIds);
  return detach(s, c, step.wagonIds);
}

function parkZoneWagons(s: GameState, c: Consist, step: CargoStep) {
  if (c.uncoupling && !c.uncoupling.split) return null;
  const ids = zoneWagons(s, c, step);
  if (!ids.length) return null;
  const loco = c.vehicleIds.find((id) => !ids.includes(id))!;
  const error = detach(s, c, ids);
  const driver = s.consists.find((x) => x.vehicleIds.includes(loco));
  if (!error && driver) reportParked(s, driver, ids, step);
  return error;
}

function beginZoneCargo(s: GameState, c: Consist, step: CargoStep) {
  try {
    if (zoneOrdersPlaced(s, c, step)) return parkZoneWagons(s, c, step);
  } catch (error) {
    return error instanceof Error ? error.message : 'Ladeschritt offen.';
  }
  const goal = zoneGoal(
    s,
    c,
    step.site,
    s.orders.find((o) => step.orderIds.includes(o.id))?.commodity,
  );
  if (!goal) return 'Ladezone in dieser Lage nicht erreichbar.';
  return drive(s, c, goal.edgeId, goal.distance);
}

function holds(c: Consist, wagonIds: string[]) {
  return wagonIds.every((id) => c.vehicleIds.includes(id));
}

function arrived(c: Consist): Check {
  if (moving(c)) return { wait: c.status };
  return c.stopReason === 'manual' ? 'interrupted' : 'done';
}

function atDriveGoal(
  s: GameState,
  c: Consist,
  step: Extract<ShuntStep, { kind: 'drive' }>,
) {
  const tip = locate(s.network, c.path, c.head);
  return (
    tip.edgeId === step.edgeId && Math.abs(tip.distance - step.distance) < 0.05
  );
}

function detached(c: Consist, wagonIds: string[]): Check {
  if (c.uncoupling && !c.uncoupling.split) return { wait: c.status };
  return wagonIds.some((id) => c.vehicleIds.includes(id))
    ? { wait: 'Abkuppeln nicht möglich.' }
    : 'done';
}

function check(s: GameState, c: Consist, step: ShuntStep): Check {
  if (serviceStep(step)) return serviceProgress(s, c, moving(c), step);
  if (cargoStep(step) && parkWagons(s, step))
    return checkZoneCargo(s, c, step, () => parkZoneWagons(s, c, step));
  if (cargoStep(step)) return checkShuntingCargo(s, c, step);
  if (step.kind === 'drive' && !moving(c) && !atDriveGoal(s, c, step))
    return 'interrupted';
  if (step.kind === 'drive' || step.kind === 'pullOut') return arrived(c);
  if (step.kind === 'detach') return detached(c, step.wagonIds);
  if (c.uncoupling && !c.uncoupling.split) return { wait: c.status };
  if (holds(c, step.wagonIds)) return 'done';
  const state = arrived(c);
  if (state !== 'done') return state;
  return { wait: approach(s, c, step.wagonIds) ?? c.status };
}

function finishStep(s: GameState, o: ShuntingOrder) {
  o.current++;
  o.started = false;
  o.reason = '';
  if (o.current < o.steps.length) return;
  o.status = 'done';
  o.reason = 'Alle Schritte erledigt.';
  reportDone(s, o);
}

function reportDone(s: GameState, o: ShuntingOrder) {
  const c = locomotiveConsist(s, o.locomotiveId);
  const goal = finalGoal(o);
  const message = `Rangierauftrag erledigt${goal ? ` (Ziel: ${goal})` : ''}, warte auf Anweisungen.`;
  if (!c) return emit(s, message, 'success');
  const call = voiced(driverCall(s, c), 'shunt-done', { goal: goal ?? '' });
  radio(s, call, message, 'success');
}

function reportStart(s: GameState, o: ShuntingOrder, c: Consist) {
  if (o.reported) return;
  o.reported = true;
  reportShuntingStart(s, o, c);
}

function interrupt(o: ShuntingOrder) {
  o.status = 'paused';
  o.started = false;
  o.reason = 'Fahrt angehalten · Fortsetzen beginnt den Schritt neu.';
}

function needsBoarding(s: GameState, c: Consist, step: ShuntStep) {
  if (!c.uncoupling) return false;
  if (!c.uncoupling.split) return true;
  if (step.kind === 'detach') return false;
  if (step.kind === 'couple') {
    const other = group(s, step.wagonIds);
    return !other || !couplePoint(s, c, other);
  }
  if (cargoStep(step) && parkWagons(s, step)) {
    try {
      return !zoneOrdersPlaced(s, c, step);
    } catch {
      return true;
    }
  }
  return true;
}

function beginStep(s: GameState, c: Consist, o: ShuntingOrder) {
  if (moving(c) || c.service || needsBoarding(s, c, o.steps[o.current]))
    return void (o.reason = c.status);
  if (!refreshDispatch(s, c, o)) return;
  const step = o.steps[o.current];
  const error = begin(s, c, step, o.locomotiveId);
  if (error && o.dispatch) o.dispatch.retryAt = s.time + 5;
  if (error && error !== o.reason)
    reportRefusedPoints(s, c, stepGoal(s, step), error);
  if (
    cargoStep(step) ||
    step.kind === 'detach' ||
    error === SPLIT_GROUP ||
    (!error && o.reason === SPLIT_GROUP)
  )
    reportShuntHold(s, c, o, error);
  o.reason = error ?? '';
  o.started = !error;
  if (o.started) reportStart(s, o, c);
}

function retryDispatch(
  s: GameState,
  c: Consist,
  o: ShuntingOrder,
  step: ShuntStep,
) {
  if (!o.dispatch || moving(c) || c.uncoupling || c.stopReason === 'manual')
    return false;
  if (step.kind === 'couple') {
    if (holds(c, step.wagonIds)) return false;
    const g = group(s, step.wagonIds);
    if (
      g &&
      g.vehicleIds.length === step.wagonIds.length &&
      couplePoint(s, c, g)
    )
      return false;
  } else if (step.kind === 'drive') {
    if (atDriveGoal(s, c, step)) return false;
  } else return false;
  o.started = false;
  o.reason = 'Fahrweg oder Wagengruppe geändert. Plane neu.';
  o.dispatch.retryAt = s.time + 2;
  return true;
}

function runOrder(s: GameState, o: ShuntingOrder) {
  const c = locomotiveConsist(s, o.locomotiveId);
  if (!c || c.offstage || c.cab) return interrupt(o);
  if (c.speed > 0) delete o.wait;
  const step = o.steps[o.current];
  if (!o.started) return beginStep(s, c, o);
  if (retryDispatch(s, c, o, step)) return;
  const state = check(s, c, step);
  if (state === 'done') return finishStep(s, o);
  if (state === 'interrupted') return interrupt(o);
  if (state.wait === SPLIT_GROUP) reportShuntHold(s, c, o, state.wait);
  else if (o.reason === SPLIT_GROUP) reportShuntHold(s, c, o, null);
  o.reason = state.wait;
}

export function tickShunting(s: GameState) {
  for (const o of s.shunting) if (o.status === 'running') runOrder(s, o);
}

function parkWagons(s: GameState, step: CargoStep) {
  return zoneCargoSite(step.site, s) && !pointStep(s, step.orderIds);
}
