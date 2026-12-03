import type {
  Consist,
  GameState,
  ServiceId,
  TravelDirection,
} from '../shared/types';
import { portalById } from './portals';
import { emit } from './engine-events';
import { trainCategories } from './train-categories';
import { trainLabel } from './train-numbers';
import { SERVICE_NAMES, SERVICES, serviceLines } from './train-services';
import { currentEntry, LATE_THRESHOLD } from './timetable';

export type WaitingTrain = {
  service: ServiceId;
  label: string;
  rank: number;
  planned: number;
  number: number;
  late: boolean;
  preferred: boolean;
};

function serviceConsist(s: GameState, service: ServiceId) {
  const id = s[service]?.consistId;
  return s.consists.find((c) => c.id === id);
}

function wantsEntry(s: GameState, service: ServiceId, c: Consist) {
  if (!c.offstage) return false;
  if (service === 'freight')
    return ['scheduled', 'collecting'].includes(s.freight!.phase);
  const p = s[service]!;
  return (
    p.phase === 'scheduled' &&
    p.enabled &&
    s.time >= p.nextDue &&
    s.time >= p.availableAt
  );
}

function fallbackLabel(s: GameState, service: ServiceId) {
  if (service !== 'freight') return SERVICE_NAMES[service];
  return s.freight!.phase === 'collecting' ? 'Übergabelok' : 'Übergabezug';
}

function inboundHeading(s: GameState, c: Consist): TravelDirection {
  const heading = portalById(s.network, c.offstage!).heading;
  return heading === 'west' ? 'east' : 'west';
}

function plannedArrival(s: GameState, service: ServiceId, c: Consist) {
  const entry = c.train ? currentEntry(s, service, c) : undefined;
  if (entry?.plannedArrival != null) return entry.plannedArrival;
  if (service === 'freight' && s.freight!.phase === 'collecting') return s.time;
  const runIn = serviceLines[service].runIn[inboundHeading(s, c)];
  return s[service]!.nextDue + runIn;
}

function waitingTrain(s: GameState, service: ServiceId): WaitingTrain | null {
  const c = serviceConsist(s, service);
  if (!c || !wantsEntry(s, service, c)) return null;
  const line = serviceLines[service];
  const planned = plannedArrival(s, service, c);
  const runIn = line.runIn[inboundHeading(s, c)];
  return {
    service,
    label: trainLabel(c.train) || fallbackLabel(s, service),
    rank: trainCategories[c.train?.category ?? line.category].rank,
    planned,
    number: c.train?.number ?? 0,
    late: s.time + runIn - planned > LATE_THRESHOLD,
    preferred: s.timetable.precedence === service,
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
  return SERVICES.map((service) => waitingTrain(s, service))
    .filter((t): t is WaitingTrain => t !== null)
    .sort(compare);
}

export function precedenceReason(s: GameState, service: ServiceId) {
  const first = waitingTrains(s)[0];
  if (!first || first.service === service) return null;
  return `${first.label} hat Vorrang.`;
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
