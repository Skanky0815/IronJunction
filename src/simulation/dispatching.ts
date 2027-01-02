import { idleDemand } from './demand-traffic';
import { passengerFor } from './linked-rotation';
import { receivedPassage, waitsForPassage } from './linked-schedule';
import { lineStop } from './line-plan';
import { stateLevel } from '../levels/catalog';
import { plannedCall, callTiming } from './run-plan';
import { runId, operatingRuns, type OperatingRun } from './operating-runs';
import type { Consist, GameState, ServiceId } from '../shared/types';
import { inboundDirection } from './service-portals';
import { entryClear } from './traffic';
import { lineArrived } from './line-arrival';
import { lineTrainOf } from './virtual-line';
import { dueAtNeighbour } from './dispatch-due';
import { approachHold } from './departure-path';
import { entryConflict } from './station-conflicts';
import { isRescue, rescueAhead, rescueAtEntry } from './rescue-precedence';
import { emit } from './engine-events';
import { trainCategories } from './train-categories';
import { trainLabel } from './train-numbers';
import { SERVICE_NAMES, lineFor } from './train-services';
import { currentEntry, LATE_THRESHOLD } from './timetable';

export type WaitingTrain = {
  runId: string;
  service: ServiceId;
  portal: string;
  consistId: string;
  label: string;
  rank: number;
  planned: number;
  number: number;
  late: boolean;
  preferred: boolean;
  atEntry: boolean;
};

function entryWish(s: GameState, trip: OperatingRun, c: Consist) {
  if (trip.kind === 'manual' || (trip.kind === 'slot' && trip.run.counter))
    return null;
  const { service } = trip;
  if (!c.offstage) return null;
  if (lineTrainOf(s, c.id)) return lineArrived(s, c) ? 'entry' : null;
  if (waitsForPassage(s, c, c.offstage)) return null;
  if (trip.kind === 'slot')
    return (trip.phase === 'scheduled' || trip.phase === 'inbound') &&
      s.time >= trip.due
      ? 'neighbour'
      : null;
  return dueAtNeighbour(s, service, c) ? 'neighbour' : null;
}

function fallbackLabel(s: GameState, service: ServiceId) {
  if (service !== 'freight') return SERVICE_NAMES[service];
  return s.freight!.phase === 'collecting' ? 'Übergabelok' : 'Übergabezug';
}

function plannedArrival(s: GameState, service: ServiceId, c: Consist) {
  const entry = c.train ? currentEntry(s, service, c) : undefined;
  if (entry?.plannedArrival != null) return entry.plannedArrival;
  if (service === 'freight' && s.freight!.phase === 'collecting') return s.time;
  const due =
    service === 'passenger'
      ? passengerFor(s, c.id)!.nextDue
      : s[service]!.nextDue;
  return plannedCall(
    s,
    c,
    service,
    inboundDirection(service, c.offstage!, s.network),
    due,
  ).plannedArrival;
}

function approachTime(s: GameState, trip: OperatingRun, c: Consist) {
  const { service } = trip;
  const direction = inboundDirection(service, c.offstage!, s.network);
  if (s.region && trip.kind === 'slot' && !stateLevel(s)?.timing)
    return lineFor(s, service).runIn[direction];
  return trip.kind === 'slot'
    ? callTiming(
        stateLevel(s)!,
        trip.run.service,
        direction,
        lineStop(s, trip.run.consistId)?.line.id,
      ).runIn
    : lineFor(s, service).runIn[direction];
}
function waitingTrain(s: GameState, trip: OperatingRun): WaitingTrain | null {
  const { service, consistId } = trip;
  const c = s.consists.find((c) => c.id === consistId);
  const wish = c && entryWish(s, trip, c);
  if (!c || !wish) return null;
  if (!c.train && idleDemand(s, c.id)) return null;
  const line = lineFor(s, service);
  const planned =
    trip.kind === 'slot' ? trip.run.arrival : plannedArrival(s, service, c);
  const runIn = approachTime(s, trip, c);
  return {
    service,
    portal: c.offstage!,
    runId: runId(trip),
    consistId: c.id,
    label:
      trainLabel(c.train) ||
      (trip.kind === 'slot'
        ? trainLabel({ category: line.category, number: trip.run.number })
        : fallbackLabel(s, service)),
    rank: trainCategories[c.train?.category ?? line.category].rank,
    planned,
    number: c.train?.number ?? (trip.kind === 'slot' ? trip.run.number : 0),
    late: s.time + runIn - planned > LATE_THRESHOLD,
    preferred: s.timetable.precedence === runId(trip),
    atEntry: wish === 'entry',
  };
}

function compare(a: WaitingTrain, b: WaitingTrain) {
  return (
    Number(b.preferred) - Number(a.preferred) ||
    Number(a.late) - Number(b.late) ||
    a.rank - b.rank ||
    a.planned - b.planned ||
    a.number - b.number
  );
}

export function waitingTrains(s: GameState) {
  return operatingRuns(s)
    .map((trip) => waitingTrain(s, trip))
    .filter((t): t is WaitingTrain => t !== null)
    .sort(compare);
}

function holdsBack(s: GameState, lead: WaitingTrain, portal: string) {
  if (lead.portal === portal) return true;
  const c = s.consists.find((x) => x.id === lead.consistId)!;
  return entryClear(s, lead.portal) && !entryConflict(s, c);
}

export function precedenceReason(
  s: GameState,
  service: ServiceId,
  portal: string,
  consistId?: string,
) {
  const rescue = rescueAtEntry(s, portal);
  const c = rescue && s.consists.find((x) => x.id === rescue.consistId);
  if (c && lineArrived(s, c) && entryClear(s, rescue.portalId))
    if (!entryConflict(s, c))
      return `Abschlepplok ${trainLabel(rescue.train)} hat Vorrang.`;
  for (const lead of waitingTrains(s).filter((t) => t.atEntry)) {
    if (consistId ? lead.consistId === consistId : lead.service === service)
      return null;
    if (holdsBack(s, lead, portal)) return `${lead.label} hat Vorrang.`;
  }
  return null;
}

function departureQueue(s: GameState, portal: string) {
  const waiting = waitingTrains(s).filter(
    (t) =>
      !t.atEntry &&
      t.portal === portal &&
      (s.interlockingMode !== 'manual' ||
        s.lineBlocks.some((line) =>
          line.offers.some((o) => o.consistId === t.consistId && o.granted),
        )),
  );

  if (!s.linked || s.interlockingMode !== 'automatic' || waiting.length < 2)
    return waiting;
  const first = waiting[0];
  const received = waiting.find((t) => {
    if (t.rank !== first.rank || t.preferred !== first.preferred) return false;
    const train = s.consists.find((c) => c.id === t.consistId)!;
    return receivedPassage(s, train, portal) && !entryConflict(s, train);
  });
  return received
    ? [received, ...waiting.filter((t) => t !== received)]
    : waiting;
}

export function departurePrecedence(
  s: GameState,
  consistId: string,
  portal: string,
) {
  const rescue = rescueAhead(s, consistId, portal);
  if (rescue) return rescue;
  const waiting = departureQueue(s, portal);
  const current = s.consists.find((c) => c.id === consistId)!;
  const hold = approachHold(s, current);
  if (isRescue(s, consistId)) return hold;
  const lead = hold
    ? waiting[0]
    : waiting.find(
        (t) =>
          t.consistId === consistId ||
          !approachHold(
            s,
            s.consists.find((c) => c.id === t.consistId)!,
          ),
      );
  return lead && lead.consistId !== consistId
    ? [`${lead.label} hat Vorrang.`, hold].filter(Boolean).join(' ')
    : hold;
}

export function admitted(s: GameState, consistId: string) {
  if (!s.timetable.precedence) return;
  const trip = operatingRuns(s).find((t) => t.consistId === consistId);
  if (trip && s.timetable.precedence === runId(trip))
    s.timetable.precedence = null;
}

export function givePrecedence(s: GameState, service: ServiceId, id?: string) {
  if (s.interlockingMode !== 'manual')
    throw Error(
      'Die Zugfolge legt der Fahrdienstleiter nur im manuellen Stellwerk fest.',
    );
  const candidates = waitingTrains(s).filter(
    (t) => t.service === service && (id === undefined || id === t.runId),
  );
  if (candidates.length > 1)
    throw Error('Bitte eine einzelne Zugfahrt wählen.');
  const train = candidates[0];
  if (!train) throw Error('Dieser Zug wartet nicht auf Einfahrt.');
  s.timetable.precedence = train.runId;
  emit(s, `Fahrdienstleiter lässt ${train.label} vor.`);
}
