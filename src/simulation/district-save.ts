import { mixedReason, mixedWagon, openingWagons } from './mixed-passenger';
import { passengerSiding } from './passenger-storage';
import { validRegionSlot } from './region-slots';
import { slotOperation } from './run-intent';
import { linkedRoute } from './linked-plan';
import { counterPlatform, counterServices } from './counter-plan';
import { timeOfDay } from './service-day';
import type { ScheduledRun } from '../shared/scheduled-run';
import { serviceExit } from './service-portals';
import type { GameState } from '../shared/types';
import { duty } from './level-services';
import { freightPlan } from './level-freight';
import { REGULAR_SERVICES } from './train-services';

export function validateServices(s: GameState, base: GameState) {
  if (
    (s.guideTimes !== undefined) !== !!base.guideTimes ||
    (s.turntable !== undefined) !== !!base.turntable
  )
    throw Error('Fremde Betriebsdaten.');
  for (const key of REGULAR_SERVICES) {
    const service = key === 'counterPassenger' ? 'passenger' : key;
    if (s[key] !== undefined && (!s[key] || !duty(base, 'dispatch', service)))
      throw Error('Fremde Zugdienste.');
  }
  if (s.freight !== undefined && (!s.freight || !freightPlan(base).handover))
    throw Error('Fremder Übergabedienst.');
  if (
    (s.scheduledRuns !== undefined && !Array.isArray(s.scheduledRuns)) ||
    s.scheduledRuns?.length !== base.scheduledRuns?.length
  )
    throw Error('Ungültiger Fahrplan.');
}

export function validateRuns(s: GameState, base: GameState) {
  if (base.guideTimes) {
    const g = s.guideTimes;
    if (
      !g ||
      typeof g !== 'object' ||
      Array.isArray(g) ||
      [g.arrival, g.departure].some(
        (t) => t !== undefined && (!Number.isFinite(t) || t < 0 || t > s.time),
      ) ||
      (g.arrival ?? 0) > (g.departure ?? s.time)
    )
      throw Error('Ungültige Richtzeiten.');
  }
  validateServiceRuns(s, base);
}
function validCounter(s: GameState, r: ScheduledRun, ref: ScheduledRun) {
  const plan = counterPlatform(s);
  const job = counterServices(s).find((x) => x.at === timeOfDay(r.slot));
  return (
    job?.number === r.number &&
    r.track === plan.track &&
    r.entry === ref.entry &&
    r.exit === serviceExit(s.network, r.service, plan.exit).id &&
    r.departure === r.slot &&
    r.arrival === r.slot - plan.lead &&
    r.due === r.arrival
  );
}

function validRoute(s: GameState, r: ScheduledRun, ref: ScheduledRun) {
  if (s.region) return validRegionSlot(s, r);
  if (r.counter) return validCounter(s, r, ref);
  const route = linkedRoute(s, r.service, r.slot, r.visit, r.consistId);
  const yard = duty(s, 'exchange', r.service, r.consistId)?.yard;
  return (
    r.entry === route.entry &&
    r.exit === route.exit &&
    r.number === route.number &&
    (r.track === route.track || (!!yard && r.track === yard.arrival))
  );
}
function validStorage(s: GameState, r: ScheduledRun) {
  if (
    r.coachId !== undefined &&
    (r.coachId === r.consistId || !s.consists.some((c) => c.id === r.coachId))
  )
    return false;

  return true;
}
function validPhase(s: GameState, r: ScheduledRun) {
  const task = slotOperation(s, r);
  const turn = task === 'turn',
    exchange = task === 'exchange';
  if (!validStorage(s, r)) return false;
  const siding = passengerSiding(s, r);
  if (r.phase === 'preparing')
    return (
      !!s.region &&
      !!(r.returnNumber || (siding && (r.counter || r.terminates)))
    );
  if (['head', 'loop', 'neck', 'returning'].includes(r.phase))
    return turn && !!r.coachId && !s.region;
  if (r.counter && siding && r.phase === 'scheduled') return !!r.coachId;
  if (r.phase === 'stabled') return !!r.terminates && !!siding && !!r.coachId;
  if (['collecting', 'pulling'].includes(r.phase))
    return !!exchange && !!r.coachId;
  if (r.coachId !== undefined) return false;
  return ordinaryPhase(r, turn);
}
function ordinaryPhase(r: ScheduledRun, turn: boolean) {
  if (r.counter)
    return ['scheduled', 'boarding', 'departing', 'outbound'].includes(r.phase);
  if (r.phase === 'unloading') return !!turn;
  return [
    'scheduled',
    'inbound',
    'arriving',
    'boarding',
    'departing',
    'outbound',
  ].includes(r.phase);
}
function validFormation(s: GameState, base: GameState, r: ScheduledRun) {
  const c = s.consists.find((c) => c.id === r.consistId);
  if (!c) return false;
  const ref = base.consists.find((t) => t.id === r.consistId)!;
  const exchange = duty(base, 'exchange', r.service, r.consistId);
  const refRun = base.scheduledRuns!.find((x) => x.consistId === r.consistId)!;
  const parked =
    refRun.coachId && base.consists.find((c) => c.id === refRun.coachId);
  const freight = openingWagons(base, refRun);
  const required = parked
    ? [...ref.vehicleIds, ...parked.vehicleIds]
    : ref.vehicleIds
        .slice(0, exchange?.yard.core)
        .filter((id) => !freight.includes(id));
  const coaches =
    r.coachId && !exchange
      ? s.consists.find((t) => t.id === r.coachId)
      : undefined;
  const ids = [...c.vehicleIds, ...(coaches?.vehicleIds ?? [])];
  if (parked && r.coachId && c.vehicleIds.length !== 1) return false;
  return (
    (!r.counter ||
      !!parked ||
      ids.every((id, i) => id === ref.vehicleIds[i])) &&
    c.vehicleIds.includes(ref.vehicleIds[0]) &&
    required.every((id) => ids.includes(id)) &&
    (!!exchange || validMixed(s, r, ids, required.length, freight))
  );
}
function validMixed(
  s: GameState,
  r: ScheduledRun,
  ids: string[],
  count: number,
  freight: string[],
) {
  const extra = ids.filter((id) => mixedWagon(s, r, id));
  if (ids.length !== count + extra.length) return false;
  if (r.phase === 'preparing') return true;
  if (!['scheduled', 'inbound', 'arriving', 'unloading'].includes(r.phase))
    return (
      !extra.length ||
      !mixedReason(
        s,
        r,
        s.consists.find((c) => c.id === r.consistId)!,
      )
    );
  if (r.visit > 1) return true;
  return (
    extra.length === freight.length && freight.every((id) => extra.includes(id))
  );
}
function validRecords(r: ScheduledRun) {
  const times = (values: Record<number, number>) =>
    Object.entries(values).every(
      ([key, v]) => Number.isFinite(Number(key)) && Number.isFinite(v),
    );
  return (
    [r.actual, r.arrivals, r.stops].every(
      (x) => x && typeof x === 'object' && !Array.isArray(x),
    ) &&
    times(r.actual) &&
    times(r.arrivals) &&
    Object.values(r.stops).every((v) => typeof v === 'string')
  );
}
function validateServiceRuns(s: GameState, base: GameState) {
  for (const ref of base.scheduledRuns ?? []) {
    const r = s.scheduledRuns!.find((x) => x.consistId === ref.consistId);
    if (
      !r ||
      r.service !== ref.service ||
      (!s.region && r.counter !== ref.counter) ||
      !Number.isInteger(r.visit) ||
      r.visit < 1 ||
      !Number.isInteger(r.number) ||
      r.number < 1 ||
      !validRoute(base, r, ref) ||
      !validPhase(s, r) ||
      !validFormation(s, base, r) ||
      !validRecords(r) ||
      ![r.slot, r.arrival, r.departure, r.due, r.ready].every(Number.isFinite)
    )
      throw Error('Ungültiger Zuglauf.');
  }
}
