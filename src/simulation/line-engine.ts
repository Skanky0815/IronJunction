import type {
  Command,
  Consist,
  GameState,
  LineEngineJob,
  ShuntStep,
  ShuntingOrder,
} from '../shared/types';
import { capable, manBrakesUpTo } from './brake-manning';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import {
  consistWith,
  blockedReason,
  couplingSteps,
  homeSteps,
  lineEngine,
  lineEngineReason,
} from './line-engine-plan';
import { vehiclesAt } from './neighbour-stock';
import { shuntingOrder } from './shunting-plan';
import { locate } from './track';
import { attempt } from './shunting-run';
import { openTrip } from './transfer-depart';
import {
  returnFormation,
  transferBrakeRule,
  transferFormation,
} from './transfer-formation';
import { returnReason } from './transfer-return';
import { isGuardVan } from './transfer-formation-rules';

export const BRAKE_TEST = 300;
export const TURNAROUND = 1800;
const RETRY = 30;

export function handToLineEngine(
  s: GameState,
  command: Extract<Command, { type: 'handToLineEngine' }>,
) {
  const { locomotiveId, vehicleId, neighbourId } = command;
  const group = consistWith(s, vehicleId);
  if (!group) throw Error('Unbekannter Verband.');
  const reason = lineEngineReason(s, group, neighbourId, locomotiveId);
  if (reason) throw Error(reason);
  const job: LineEngineJob = {
    locomotiveId,
    neighbourId,
    wagonIds: [...group.vehicleIds],
    phase: 'coupling',
    until: 0,
    waitReason: '',
  };
  const engine = consistWith(s, locomotiveId)!;
  const plan = (state: GameState) =>
    couplingSteps(state, engine, group, neighbourId);
  const steps = plan(s);
  if (!steps) throw Error(blockedReason(s, plan));
  runSteps(s, locomotiveId, steps);
  s.transfers.lineEngines!.jobs.push(job);
}

function endJob(s: GameState, job: LineEngineJob) {
  const engines = s.transfers.lineEngines!;
  engines.jobs = engines.jobs.filter((other) => other !== job);
}

function runSteps(s: GameState, locomotiveId: string, steps: ShuntStep[]) {
  applyCommand(s, { type: 'planShunting', locomotiveId, steps });
  applyCommand(s, { type: 'startShunting', locomotiveId });
}

function stuck(c: Consist, order: ShuntingOrder) {
  if (order.started || !order.reason || c.speed || c.uncoupling) return false;
  return (
    order.status === 'running' ||
    (order.status === 'paused' && c.stopReason !== 'manual')
  );
}

function replan(s: GameState, job: LineEngineJob, c: Consist) {
  if (s.time < job.until) return;
  job.until = s.time + RETRY;
  const group = consistWith(s, job.wagonIds[0]);
  if (job.phase === 'coupling' && (!group || group === c)) return;
  const plan = (state: GameState) =>
    job.phase === 'home'
      ? homeSteps(state, c, job)
      : couplingSteps(state, c, group!, job.neighbourId);
  const steps = plan(s);
  if (!steps) return void (job.waitReason = blockedReason(s, plan));
  if (shuntingOrder(s, job.locomotiveId)?.status === 'running')
    applyCommand(s, { type: 'pauseShunting', locomotiveId: job.locomotiveId });
  runSteps(s, job.locomotiveId, steps);
}

function tickHome(s: GameState, job: LineEngineJob, c: Consist) {
  const order = shuntingOrder(s, job.locomotiveId);
  if (!order || order.status === 'done') {
    if (order && atHome(s, job, c)) return endJob(s, job);
    return replan(s, job, c);
  }
  if (order.status === 'cancelled') return endJob(s, job);
  job.waitReason = order.reason;
  if (stuck(c, order)) replan(s, job, c);
}

function atHome(s: GameState, job: LineEngineJob, c: Consist) {
  const front = locate(s.network, c.path, c.head);
  return front.edgeId === lineEngine(s, job.locomotiveId)!.home.edgeId;
}

function tickCoupling(s: GameState, job: LineEngineJob, c: Consist) {
  const order = shuntingOrder(s, job.locomotiveId);
  if (!order || order.status === 'cancelled') return endJob(s, job);
  job.waitReason = order.reason;
  if (stuck(c, order)) return replan(s, job, c);
  if (order.status !== 'done' || c.uncoupling) return;
  job.phase = 'brakeTest';
  job.until = s.time + BRAKE_TEST;
  job.waitReason = '';
  c.status = 'Bremsprobe';
  emit(s, `Lok ${s.vehicles[job.locomotiveId].number}: Bremsprobe beginnt.`);
}

function sameTrain(job: LineEngineJob, c: Consist) {
  return (
    c.vehicleIds.length === job.wagonIds.length + 1 &&
    job.wagonIds.every((id) => c.vehicleIds.includes(id))
  );
}

function depart(s: GameState, job: LineEngineJob, c: Consist) {
  const { neighbourId } = job;
  const train = c.vehicleIds.map((id) => s.vehicles[id]);
  const ordered = train[0].kind === 'locomotive' ? train : train.toReversed();
  const brakemen =
    manBrakesUpTo(ordered, transferBrakeRule(s, neighbourId)) ?? [];
  const report = transferFormation(s, c, neighbourId, brakemen);
  return attempt(s, {
    type: 'departTransfer',
    consistId: c.id,
    neighbourId,
    formation: {
      key: report.key,
      brakemen: report.brakemen,
      acceptViolations: false,
    },
  });
}

function tickBrakeTest(s: GameState, job: LineEngineJob, c: Consist) {
  if (!sameTrain(job, c)) return endJob(s, job);
  if (s.time < job.until) return;
  const error = depart(s, job, c);
  job.waitReason = error ?? '';
  if (error) {
    job.until = s.time + RETRY;
    c.status = error;
    return;
  }
  job.phase = 'away';
}

function returningWagons(s: GameState, job: LineEngineJob) {
  return vehiclesAt(s, job.neighbourId)
    .filter(
      (v) =>
        v.kind === 'wagon' &&
        (v.load <= 1e-6 ||
          s.orders.some(
            (o) => o.vehicleId === v.id && o.operation === 'unload',
          )),
    )
    .filter((v) => job.wagonIds.includes(v.id))
    .sort((a, b) => Number(isGuardVan(b)) - Number(isGuardVan(a)))
    .map((v) => v.id);
}

function returningFormation(s: GameState, job: LineEngineJob, ids: string[]) {
  const loco = s.vehicles[job.locomotiveId];
  const rule = transferBrakeRule(s, job.neighbourId, 'inbound');
  const wagons = ids.map((id) => s.vehicles[id]);
  const men = manBrakesUpTo([loco, ...wagons], rule);
  if (men) return { wagonIds: ids, brakemen: men };
  const remaining = wagons.slice(1);
  while (remaining.length) {
    const ordered = [wagons[0], ...remaining];
    const tail = ordered.findLastIndex((v) => !isGuardVan(v) && capable(v));
    if (tail > 0) ordered.push(...ordered.splice(tail, 1));
    const brakemen = manBrakesUpTo([loco, ...ordered], rule);
    if (brakemen) return { wagonIds: ordered.map((v) => v.id), brakemen };
    const spare = remaining.findLastIndex((v) => !v.load && !capable(v));
    if (spare < 0) break;
    remaining.splice(spare, 1);
  }
  return null;
}
function returnHome(s: GameState, job: LineEngineJob, ids: string[]) {
  const trip = openTrip(s, job.locomotiveId)!;
  const back = returningFormation(s, job, ids);
  if (!back) return 'Zugbildung für die Rückfahrt prüfen.';
  const { wagonIds, brakemen } = back;
  const reason = returnReason(s, trip, wagonIds);
  if (reason) return reason;
  const report = returnFormation(s, trip, wagonIds, brakemen);
  return attempt(s, {
    type: 'returnTransfer',
    locomotiveId: job.locomotiveId,
    wagonIds,
    formation: {
      key: report.key,
      brakemen: report.brakemen,
      acceptViolations: false,
    },
  });
}

function tickAway(s: GameState, job: LineEngineJob) {
  const trip = openTrip(s, job.locomotiveId);
  if (!trip) {
    job.phase = 'home';
    job.until = 0;
    return;
  }
  if (trip.phase !== 'arrived') return;
  const ready = (trip.arrivedAt ?? s.time) + TURNAROUND;
  if (s.time < Math.max(ready, job.until)) return;
  job.until = s.time + RETRY;
  const error = returnHome(s, job, returningWagons(s, job));
  if (error)
    job.waitReason = trip.calls ? error : (returnHome(s, job, []) ?? '');
}

export function tickLineEngines(s: GameState) {
  for (const job of [...(s.transfers.lineEngines?.jobs ?? [])]) {
    const c = consistWith(s, job.locomotiveId);
    if (!c) endJob(s, job);
    else if (job.phase === 'coupling') tickCoupling(s, job, c);
    else if (job.phase === 'brakeTest') tickBrakeTest(s, job, c);
    else if (job.phase === 'away') tickAway(s, job);
    else tickHome(s, job, c);
  }
}
