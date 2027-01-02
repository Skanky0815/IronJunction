import { cargoStep, stationOrders, stationConsist } from './station-loading';
import { journeyPlan } from './journey-plan';
import { validCargoStep } from './shunting-cargo';
import { serviceStep, validServiceStep } from './shunting-service';
import type {
  Consist,
  GameState,
  ShuntStep,
  ShuntingOrder,
} from '../shared/types';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import { wearsOut } from './locomotive-condition';
import { ownVehicle } from './prices';
import { pullOutZones } from './pull-out-zones';
import { RETURN_STATUS } from './shunter-uncoupling';

export const MAX_SHUNT_STEPS = 20;
const STEP_KINDS = [
  'drive',
  'couple',
  'detach',
  'load',
  'unload',
  'water',
  'sand',
  'coal',
  'pullOut',
  'repair',
  'deslag',
  'smokebox',
];
const MAX_LABEL = 80;

export function shuntingOrder(s: GameState, locomotiveId: string) {
  return s.shunting.find((o) => o.locomotiveId === locomotiveId) ?? null;
}

export function locomotiveConsist(s: GameState, locomotiveId: string) {
  return s.consists.find((c) => c.vehicleIds.includes(locomotiveId)) ?? null;
}

function wagonsValid(s: GameState, ids: unknown) {
  return (
    Array.isArray(ids) &&
    ids.length > 0 &&
    new Set(ids).size === ids.length &&
    ids.every(
      (id) =>
        typeof id === 'string' &&
        !!s.vehicles[id] &&
        (s.vehicles[id].kind !== 'locomotive' || wearsOut(s.vehicles[id])),
    )
  );
}

export function validStep(s: GameState, step: ShuntStep) {
  if (typeof step?.label !== 'string' || step.label.length > MAX_LABEL)
    return false;
  if (cargoStep(step)) return validCargoStep(s, step);
  if (serviceStep(step)) return validServiceStep(s, step);
  if (step.kind === 'pullOut')
    return pullOutZones(s.network).some((z) => z.signalId === step.signalId);
  if (step.kind !== 'drive') return wagonsValid(s, step.wagonIds);
  const edge = s.network.edges[step.edgeId];
  return (
    !!edge &&
    Number.isFinite(step.distance) &&
    step.distance >= 0 &&
    step.distance <= edge.geometry.length
  );
}

function couplesItself(steps: ShuntStep[], id: string) {
  return steps.some((x) => 'wagonIds' in x && x.wagonIds.includes(id));
}

export function validSteps(s: GameState, steps: unknown): steps is ShuntStep[] {
  return (
    Array.isArray(steps) &&
    steps.length > 0 &&
    steps.length <= MAX_SHUNT_STEPS &&
    steps.every((step) => STEP_KINDS.includes(step?.kind) && validStep(s, step))
  );
}

function ownLocomotive(s: GameState, id: string) {
  const v = s.vehicles[id];
  if (v?.kind !== 'locomotive' || !ownVehicle(v))
    throw Error('Rangieraufträge nur für eigene Lokomotiven.');
}

function stepCopy(step: ShuntStep): ShuntStep {
  if (cargoStep(step)) return { ...step, orderIds: [...step.orderIds] };
  return step.kind === 'drive' || step.kind === 'pullOut' || serviceStep(step)
    ? { ...step }
    : { ...step, wagonIds: [...step.wagonIds] };
}

export function planShunting(
  s: GameState,
  locomotiveId: string,
  steps: ShuntStep[],
) {
  ownLocomotive(s, locomotiveId);
  if (shuntingOrder(s, locomotiveId)?.status === 'running')
    throw Error('Laufenden Rangierauftrag zuerst anhalten.');
  if (!validSteps(s, steps) || couplesItself(steps, locomotiveId))
    throw Error('Ungültige Auftragskette.');
  for (const step of steps) if (cargoStep(step)) stationOrders(s, step);
  const order: ShuntingOrder = {
    locomotiveId,
    steps: steps.map(stepCopy),
    current: 0,
    started: false,
    reported: false,
    status: 'ready',
    reason: '',
  };
  s.shunting = [
    ...s.shunting.filter((o) => o !== shuntingOrder(s, locomotiveId)),
    order,
  ];
  emit(
    s,
    `Rangierauftrag mit ${steps.length === 1 ? 'einem Schritt' : `${steps.length} Schritten`} geplant.`,
  );
}

function existing(s: GameState, locomotiveId: string) {
  const o = shuntingOrder(s, locomotiveId);
  if (!o) throw Error('Kein Rangierauftrag für diese Lok.');
  return o;
}

function resumeCab(s: GameState, o: ShuntingOrder) {
  const c = locomotiveConsist(s, o.locomotiveId);
  if (!c || c.cab || c.speed || c.target !== null || c.uncoupling)
    throw Error('Lok zuerst anhalten und zurückgeben.');
  const ids = c.vehicleIds,
    before = o.beforeCab!,
    step = o.steps[o.current];
  const done =
    step.kind === 'couple' && step.wagonIds.every((id) => ids.includes(id));
  const added = done ? step.wagonIds.filter((id) => !before.includes(id)) : [];
  const expected = [...before, ...added];
  const next = o.steps[o.current + Number(done)];
  if (
    expected.length !== ids.length ||
    new Set(expected).size !== ids.length ||
    expected.some((id) => !ids.includes(id)) ||
    (next && invalidNext(s, c, next))
  ) {
    o.reason =
      'Wagengruppe passt nicht zum nächsten Schritt. Auftrag neu planen.';
    throw Error(o.reason);
  }
  delete o.beforeCab;
  if (done) o.current++;
  if (o.current === o.steps.length) {
    o.status = 'done';
    o.reason = 'Alle Schritte erledigt.';
  }
}
function invalidNext(s: GameState, c: Consist, step: ShuntStep) {
  if (step.kind === 'drive') return !journeyPlan(s, c, step);
  if (cargoStep(step)) {
    try {
      stationConsist(s, c, stationOrders(s, step));
      return false;
    } catch {
      return true;
    }
  }
  if (step.kind === 'couple')
    return !s.consists.some(
      (x) => x !== c && step.wagonIds.every((id) => x.vehicleIds.includes(id)),
    );
  if (step.kind !== 'detach') return false;
  const n = step.wagonIds.length;
  return ![c.vehicleIds.slice(0, n), c.vehicleIds.slice(-n)].some(
    (end) => end.length === n && end.every((id) => step.wagonIds.includes(id)),
  );
}
export function startShunting(s: GameState, locomotiveId: string) {
  const c = locomotiveConsist(s, locomotiveId);
  if (c?.cab) throw Error('Lok zuerst zurückgeben.');
  if (c?.quarry) throw Error('Einzelverladung zuerst anhalten.');
  const o = existing(s, locomotiveId);
  if (o.status === 'done' || o.status === 'cancelled')
    throw Error('Rangierauftrag ist beendet. Neu planen.');
  if (o.beforeCab) {
    resumeCab(s, o);
    if (o.current === o.steps.length) return emit(s, o.reason, 'success');
  }
  if (c?.uncoupling?.nextGoal) {
    delete c.uncoupling.nextGoal;
    c.status = RETURN_STATUS;
    emit(s, 'Rangierauftrag ersetzt das vorgemerkte Fahrziel.');
  }
  o.status = 'running';
  o.reason = '';
  emit(
    s,
    `Rangierauftrag: Schritt ${o.current + 1} · ${o.steps[o.current].label}.`,
  );
}

function halt(s: GameState, c: Consist | null) {
  if (
    c &&
    (c.journey ||
      c.target !== null ||
      c.reverseGoal ||
      c.quarry ||
      s.orders.some(
        (o) => o.phase === 'working' && c.vehicleIds.includes(o.vehicleId),
      ))
  )
    applyCommand(s, { type: 'stop', consistId: c.id });
}

export function pauseShunting(s: GameState, locomotiveId: string) {
  const o = existing(s, locomotiveId);
  if (o.status !== 'running') throw Error('Rangierauftrag läuft nicht.');
  halt(s, locomotiveConsist(s, locomotiveId));
  o.status = 'paused';
  o.started = false;
  o.reason = 'Angehalten · Fortsetzen beginnt den Schritt neu.';
  emit(s, 'Rangierauftrag angehalten.');
}

export function cancelShunting(s: GameState, locomotiveId: string) {
  const o = existing(s, locomotiveId);
  if (o.status === 'running') halt(s, locomotiveConsist(s, locomotiveId));
  o.status = 'cancelled';
  o.started = false;
  o.reason = 'Abgebrochen.';
  emit(s, 'Rangierauftrag abgebrochen.');
}
