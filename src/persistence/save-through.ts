import { brakeEquipment } from '../simulation/freight-brakes';
import type {
  Consist,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { occupancy } from '../simulation/track';
import {
  lineAllowsEngine,
  lineFor,
  THROUGH_SERVICES,
} from '../simulation/train-services';
import {
  sameWagons,
  throughPlan,
  throughCar,
} from '../simulation/through-fleet';
import { overtakingRule } from '../simulation/overtaking';
import { haltsAtPlatform } from '../simulation/through-routes';
import { throughLabels } from '../simulation/through';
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

function invalidAwait(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
) {
  if (t.siding === null) return t.awaitService !== null || t.awaitVisit !== 0;
  if (t.awaitService === null) return t.awaitVisit !== 0;
  return (
    t.awaitVisit < 1 ||
    !overtakingRule(s, service)?.priority.includes(t.awaitService)
  );
}

function invalidSiding(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
) {
  if (invalidAwait(s, service, t)) return true;
  if (t.siding === null) return sidingPhases.includes(t.phase);
  if (t.siding === undefined) return true;
  return (
    haltsAtPlatform(s.network, service) ||
    typeof t.siding !== 'string' ||
    !s.network.stations?.some((st) => st.freightTrackIds.includes(t.siding!))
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
    invalidPackWagon(s, c, service) ||
    (!haltsAtPlatform(s.network, service) && HALT_PHASES.includes(t.phase)) ||
    t.consistId !== lineFor(s, service).consistId ||
    !lineAllowsEngine(lineFor(s, service), s.vehicles[t.locomotiveId]) ||
    c.vehicleIds[0] !== t.locomotiveId ||
    !sameWagons(
      expressGoodsTrail(s, c.vehicleIds.slice(1)),
      throughPlan(s, service),
    ) ||
    invalidBrakemen(s, t, c)
  );
}

function invalidBrakemen(s: GameState, t: ThroughTraffic, c: Consist) {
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
    invalidSiding(s, service, t) ||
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

function invalidPackWagon(s: GameState, c: Consist, service: ThroughServiceId) {
  const plan = throughPlan(s, service);
  if (plan.formation === 'passenger') return false;
  const expected = throughCar(plan, plan.cars[0], 0);
  const wagon = s.vehicles[c.vehicleIds[1]];
  return (
    wagon?.id !== expected.id ||
    wagon.model !== expected.model ||
    wagon.facing !== expected.facing
  );
}
