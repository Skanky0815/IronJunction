import type { Consist, GameState, ServiceId } from '../shared/types';
import { inboundDirection } from './service-portals';
import { entryClear } from './traffic';
import { lineArrived } from './line-arrival';
import { lineTrainOf } from './virtual-line';
import { dueAtNeighbour } from './dispatch-due';
import { inboundRun } from './line-run';
import { entryConflict } from './station-conflicts';
import { emit } from './engine-events';
import { trainCategories } from './train-categories';
import { trainLabel } from './train-numbers';
import { SERVICE_NAMES, SERVICES, serviceLines } from './train-services';
import { currentEntry, LATE_THRESHOLD } from './timetable';

export type WaitingTrain = {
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

function serviceConsist(s: GameState, service: ServiceId) {
  const id = s[service]?.consistId;
  return s.consists.find((c) => c.id === id);
}

function entryWish(s: GameState, service: ServiceId, c: Consist) {
  if (!c.offstage) return null;
  if (lineTrainOf(s, c.id)) return lineArrived(s, c) ? 'entry' : null;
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
  const runIn =
    serviceLines[service].runIn[inboundDirection(service, c.offstage!)];
  const due =
    c.id === s.counterPassenger?.consistId
      ? s.counterPassenger.nextDue
      : s[service]!.nextDue;
  return due + inboundRun(s, c, c.offstage!).seconds + runIn;
}

function waitingTrain(
  s: GameState,
  service: ServiceId,
  c = serviceConsist(s, service),
): WaitingTrain | null {
  const wish = c && entryWish(s, service, c);
  if (!c || !wish) return null;
  const line = serviceLines[service];
  const planned = plannedArrival(s, service, c);
  const runIn = line.runIn[inboundDirection(service, c.offstage!)];
  return {
    service,
    portal: c.offstage!,
    consistId: c.id,
    label: trainLabel(c.train) || fallbackLabel(s, service),
    rank: trainCategories[c.train?.category ?? line.category].rank,
    planned,
    number: c.train?.number ?? 0,
    late: s.time + runIn - planned > LATE_THRESHOLD,
    preferred: s.timetable.precedence === service,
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
  const counter = s.consists.find(
    (c) => c.id === s.counterPassenger?.consistId,
  );
  return [
    ...SERVICES.map((service) => waitingTrain(s, service)),
    ...(counter ? [waitingTrain(s, 'passenger', counter)] : []),
  ]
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
) {
  for (const lead of waitingTrains(s).filter((t) => t.atEntry)) {
    if (lead.service === service) return null;
    if (holdsBack(s, lead, portal)) return `${lead.label} hat Vorrang.`;
  }
  return null;
}

export function departurePrecedence(
  s: GameState,
  consistId: string,
  portal: string,
) {
  const lead = waitingTrains(s).find(
    (t) =>
      !t.atEntry &&
      t.portal === portal &&
      (s.interlockingMode !== 'manual' ||
        s.lineBlocks.some((line) =>
          line.offers.some((o) => o.consistId === t.consistId && o.granted),
        )),
  );
  return lead && lead.consistId !== consistId
    ? `${lead.label} hat Vorrang.`
    : null;
}

export function admitted(s: GameState, service: ServiceId) {
  if (s.timetable.precedence === service) s.timetable.precedence = null;
}

export function givePrecedence(s: GameState, service: ServiceId) {
  if (s.interlockingMode !== 'manual')
    throw Error(
      'Die Zugfolge legt der Fahrdienstleiter nur im manuellen Stellwerk fest.',
    );
  const train = waitingTrains(s).find((t) => t.service === service);
  if (!train) throw Error('Dieser Zug wartet nicht auf Einfahrt.');
  s.timetable.precedence = service;
  emit(s, `Fahrdienstleiter lässt ${train.label} vor.`);
}
