import { wagonClass } from '../simulation/wagon-classes';
import { brakeEquipment } from '../simulation/freight-brakes';
import type {
  Consist,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { occupancy } from '../simulation/track';
import { locomotiveAllowed } from '../simulation/locomotive-classes';
import { serviceLines, THROUGH_SERVICES } from '../simulation/train-services';
import { sameWagons } from '../simulation/through-fleet';
import {
  OVERTAKING_TRACKS,
  haltsAtPlatform,
} from '../simulation/through-routes';
import { THROUGH_CONSISTS, throughLabels } from '../simulation/through';
import { shape } from './save-shape';
import { expressGoodsTrail } from './save-express-goods';

const throughTemplate = {
  enabled: true,
  interval: 0,
  nextDue: 0,
  availableAt: 0,
  visit: 0,
  completedVisits: 0,
  overtakes: 0,
  direction: '',
  phase: '',
  awaitVisit: 0,
  consistId: '',
  locomotiveId: '',
  cooldown: 0,
  waitReason: '',
  brakemen: [''],
  departAt: 0,
};

const PASSENGER_SERVICES: ThroughServiceId[] = ['express', 'rapid'];
const HALT_PHASES = ['arriving', 'boarding', 'departing'];

const sidingPhases = ['entering', 'overtaking', 'leaving'];

function invalidCounters(t: ThroughTraffic) {
  const counts = [t.visit, t.completedVisits, t.overtakes, t.awaitVisit];
  return (
    !counts.every((n) => Number.isInteger(n) && n >= 0) ||
    t.completedVisits > t.visit ||
    t.visit - t.completedVisits > 1 ||
    t.overtakes > t.visit
  );
}

function invalidTiming(t: ThroughTraffic) {
  return (
    !Number.isInteger(t.interval) ||
    t.interval < 600 ||
    t.interval > 43200 ||
    !(t.departAt >= 0) ||
    t.nextDue < 0 ||
    t.availableAt < 0 ||
    t.cooldown < 0 ||
    t.cooldown > 2
  );
}

function invalidAwait(t: ThroughTraffic) {
  if (t.siding === null) return t.awaitService !== null || t.awaitVisit !== 0;
  if (t.awaitService === null) return t.awaitVisit !== 0;
  return !['express', 'rapid', 'special'].includes(t.awaitService);
}

function invalidSiding(service: ThroughServiceId, t: ThroughTraffic) {
  if (invalidAwait(t)) return true;
  if (t.siding === null) return sidingPhases.includes(t.phase);
  if (t.siding === undefined) return true;
  return (
    haltsAtPlatform(service) ||
    (service !== 'goods' && t.awaitService !== null) ||
    typeof t.siding !== 'string' ||
    !OVERTAKING_TRACKS.includes(t.siding)
  );
}

function invalidTrain(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist | undefined,
) {
  return (
    !c ||
    (!PASSENGER_SERVICES.includes(service) && invalidPackWagon(s, c)) ||
    (service !== 'express' && HALT_PHASES.includes(t.phase)) ||
    t.consistId !== THROUGH_CONSISTS[service] ||
    !locomotiveAllowed(
      s.vehicles[t.locomotiveId],
      serviceLines[service].category,
    ) ||
    c.vehicleIds[0] !== t.locomotiveId ||
    !sameWagons(expressGoodsTrail(s, c.vehicleIds.slice(1)), service) ||
    invalidBrakemen(s, service, t, c)
  );
}

function invalidBrakemen(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist,
) {
  if (PASSENGER_SERVICES.includes(service)) return t.brakemen.length > 0;
  return (
    new Set(t.brakemen).size !== t.brakemen.length ||
    t.brakemen.some(
      (id) =>
        !c.vehicleIds.includes(id) ||
        brakeEquipment(s.vehicles[id]).handWeight <= 0,
    )
  );
}

function invalidThrough(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist | undefined,
) {
  return (
    !shape(t, throughTemplate) ||
    invalidCounters(t) ||
    invalidTiming(t) ||
    !['eastbound', 'westbound'].includes(t.direction) ||
    !Object.hasOwn(throughLabels, t.phase) ||
    invalidSiding(service, t) ||
    invalidTrain(s, service, t, c)
  );
}

function outsideSiding(s: GameState, c: Consist, siding: string) {
  return (
    c.target !== null ||
    c.speed !== 0 ||
    occupancy(s)
      .filter((o) => o.consistId === c.id)
      .some((o) => o.edgeId !== siding)
  );
}

export function validateThrough(s: GameState) {
  for (const service of THROUGH_SERVICES) {
    const t = s[service];
    if (!t) continue;
    const c = s.consists.find((c) => c.id === t.consistId);
    if (invalidThrough(s, service, t, c))
      throw Error('Ungültiger Durchgangsfahrplan.');
    if ((t.phase === 'scheduled') !== !!c!.offstage)
      throw Error('Durchgangszug außerhalb seines Fahrplans.');
    if (t.phase === 'overtaking' && outsideSiding(s, c!, t.siding!))
      throw Error('Überholung außerhalb des Überholgleises.');
  }
}

function invalidPackWagon(s: GameState, c: Consist) {
  const wagon = s.vehicles[c.vehicleIds[1]];
  return (
    !wagon || wagonClass(wagon.model)?.key !== 'pwg' || wagon.facing !== -1
  );
}
