import { counterId, CROSSING_TIMES } from '../simulation/passenger-crossings';
import { platformStop } from '../simulation/station-stops';
import type {
  Consist,
  GameState,
  PassengerTraffic,
  ServiceFormation,
} from '../shared/types';
import { platformTracks } from '../simulation/train-goals';
import { locate, occupancy } from '../simulation/track';
import { shape } from './save-shape';
import { locomotiveAllowed } from '../simulation/locomotive-classes';
import { PASSENGER_DWELL } from '../simulation/passenger';
import { coachIdsOf } from '../simulation/passenger-formation';
import {
  formationIssues,
  wagonClassByKey,
} from '../simulation/service-formation';
import {
  PASSENGER_BAGGAGE,
  BAGGAGE_CARGO,
} from '../simulation/passenger-baggage';

const passengerTemplate = {
  enabled: true,
  interval: 0,
  nextDue: 0,
  availableAt: 0,
  visit: 0,
  completedVisits: 0,
  stops: 0,
  direction: '',
  phase: '',
  consistId: '',
  locomotiveId: '',
  dwellRemaining: 0,
  cooldown: 0,
  waitReason: '',
};

const passengerPhases = [
  'scheduled',
  'approaching',
  'atSignal',
  'arriving',
  'boarding',
  'departing',
];

function invalidTimetable(p: PassengerTraffic) {
  return (
    !shape(p, passengerTemplate) ||
    !Number.isInteger(p.interval) ||
    p.interval < 60 ||
    p.interval > 7200 ||
    p.nextDue < 0 ||
    p.availableAt < 0 ||
    ![p.visit, p.completedVisits, p.stops].every(Number.isInteger) ||
    p.completedVisits < 0 ||
    p.completedVisits > p.stops ||
    p.stops > p.visit ||
    p.visit - p.completedVisits > 1
  );
}

function invalidSchedule(
  s: GameState,
  p: PassengerTraffic,
  c: Consist | undefined,
) {
  return (
    invalidTimetable(p) ||
    (p.crossingPartnerVisit !== undefined &&
      (!Number.isInteger(p.crossingPartnerVisit) ||
        p.crossingPartnerVisit < 1 ||
        p.crossingPartnerVisit > 10000)) ||
    !['eastbound', 'westbound'].includes(p.direction) ||
    !passengerPhases.includes(p.phase) ||
    p.dwellRemaining < 0 ||
    p.dwellRemaining > PASSENGER_DWELL ||
    p.cooldown < 0 ||
    p.cooldown > 2 ||
    !c ||
    !locomotiveAllowed(s.vehicles[p.locomotiveId], 'P') ||
    JSON.stringify(c.vehicleIds) !==
      JSON.stringify([p.locomotiveId, ...expectedWagons(s, p)])
  );
}

const formationTemplate = { name: '', locomotive: '', wagons: [''] };

function badFormation(s: GameState, f: unknown) {
  return (
    !shape(f, formationTemplate) ||
    formationIssues(s, 'passenger', f as ServiceFormation).length > 0
  );
}

function invalidFormation(s: GameState, p: PassengerTraffic) {
  const counter = p.consistId === s.counterPassenger?.consistId;
  if (counter)
    return p.formation !== undefined || p.nextFormation !== undefined;
  const next = p.nextFormation;
  return (
    (p.formation !== undefined && badFormation(s, p.formation)) ||
    (next !== undefined && next !== 'standard' && badFormation(s, next))
  );
}

function formationMismatch(s: GameState, p: PassengerTraffic, c: Consist) {
  if (!p.formation) return false;
  const models = c.vehicleIds.slice(1).map((id) => s.vehicles[id]?.model);
  const wanted = p.formation.wagons.map((key) => wagonClassByKey(key)?.model);
  return JSON.stringify(models) !== JSON.stringify(wanted);
}

function expectedWagons(s: GameState, p: PassengerTraffic) {
  const ids = [PASSENGER_BAGGAGE, ...coachIdsOf(p)];
  return p.consistId === s.counterPassenger?.consistId
    ? ids.map(counterId)
    : ids;
}
function boardingOutsidePlatform(
  s: GameState,
  p: PassengerTraffic,
  c: Consist,
) {
  const { edgeId, direction } = locate(s.network, c.path, c.head);
  if (
    !platformTracks(s.network, direction).includes(edgeId) ||
    (p.stop && p.stop.edgeId !== edgeId)
  )
    return true;
  const low = platformStop(s.network, -1, edgeId).distance - 40;
  const high = platformStop(s.network, 1, edgeId).distance + 40;
  return (
    c.target !== null ||
    c.speed !== 0 ||
    occupancy(s)
      .filter((o) => o.consistId === c.id)
      .some((o) => o.edgeId !== edgeId || o.low < low || o.high > high)
  );
}

export function validatePassenger(s: GameState) {
  if (
    s.counterPassenger &&
    (!s.passenger ||
      s.counterPassenger.locomotiveId === s.passenger.locomotiveId ||
      !s.counterPassenger.locomotiveId.endsWith('-kreuzung') ||
      !CROSSING_TIMES.includes(s.counterPassenger.nextDue % 86400))
  )
    throw Error('Ungültiger Kreuzungspersonenzug.');
  for (const p of [s.passenger, s.counterPassenger])
    if (p) validateOnePassenger(s, p);
}
function validateOnePassenger(s: GameState, p: PassengerTraffic) {
  const c = s.consists.find((c) => c.id === p.consistId);
  if (invalidFormation(s, p))
    throw Error('Ungültige Zugvorlage des Personenzugs.');
  if (invalidSchedule(s, p, c)) throw Error('Ungültiger Personenfahrplan.');
  if (formationMismatch(s, p, c!))
    throw Error('Ungültige Zugvorlage des Personenzugs.');
  if ((p.phase === 'scheduled') !== !!c!.offstage)
    throw Error('Personenzug außerhalb seines Fahrplans.');
  if (p.phase === 'boarding' && boardingOutsidePlatform(s, p, c!))
    throw Error('Fahrgastwechsel außerhalb des Bahnsteigs.');
  for (const id of expectedWagons(s, p).slice(1))
    if (
      s.vehicles[id].orderId !== null ||
      s.vehicles[id].cargo !== 'Reisende' ||
      s.vehicles[id].load !== 3
    )
      throw Error('Ungültiger Personenwagen.');
  const post = s.vehicles[expectedWagons(s, p)[0]];
  if (
    post.orderId !== null ||
    post.cargo !== BAGGAGE_CARGO ||
    post.facing !== -1
  )
    throw Error('Ungültiger Gepäckwagen.');
}
