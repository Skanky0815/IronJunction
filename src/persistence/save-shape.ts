import { rescueEngine } from '../simulation/rescue';
import { stationById } from '../simulation/neighbour-stock';
import { freightPlan } from '../simulation/level-freight';
import { expressGoodsWagon } from '../simulation/express-goods';
import { isCharacter } from '../shared/characters';
import { isVoiceLine } from '../shared/voice-lines';
import { counterWagons } from '../simulation/passenger-crossings';
import type {
  DomainEvent,
  GameState,
  ThroughServiceId,
  RouteReservation,
  Vehicle,
} from '../shared/types';
import { startStation } from '../simulation/district';
import { validateServices } from '../simulation/district-save';
import type { StationKey } from '../shared/district';
import { passengerStock } from '../simulation/world-fleet';
import { formationWagons } from '../simulation/passenger-formation';
import { wagonClassByKey } from '../simulation/service-formation';
import {
  assignedLocomotive,
  lineFor,
  THROUGH_SERVICES,
  SERVICES,
  type ServiceLine,
} from '../simulation/train-services';
import {
  throughPlan,
  throughVehicles,
  throughWagonIds,
} from '../simulation/through-fleet';
import { throughBrakeRule } from '../simulation/through-formation';
import { goodsCars } from '../simulation/through-pool';
import { freightBaggage, fleetForVisit } from '../simulation/freight-fleet';
import { offerFor, purchasedVehicle } from '../simulation/procurement';
import { pickupFleet } from '../simulation/transfer-pickup';

export type SaveContext = {
  s: GameState;
  base: GameState;
  knownVehicles: Record<string, Vehicle>;
};

export function shape(value: unknown, template: unknown): boolean {
  if (typeof template === 'number')
    return typeof value === 'number' && Number.isFinite(value);
  if (template === null)
    return (
      value === null || (typeof value === 'number' && Number.isFinite(value))
    );
  if (typeof template !== 'object') return typeof value === typeof template;
  if (Array.isArray(template))
    return Array.isArray(value) && value.every((x) => shape(x, template[0]));
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(template as Record<string, unknown>).every(([k, v]) =>
    shape((value as Record<string, unknown>)[k], v),
  );
}

export const reservationTemplate: RouteReservation = {
  released: false,
  mode: 'shunt',
  id: '',
  phase: 'active',
  consistId: '',
  start: 0,
  headAtStart: 0,
  end: 0,
  sections: [{ edgeId: '', legIndex: 0, low: 0, high: 0, releaseAt: 0 }],
  switches: [{ switchId: '', branch: '', releaseAt: 0 }],
  crossings: [{ crossingId: '', releaseAt: 0 }],
  signals: [{ signalId: '', passAt: 0, releaseAt: 0 }],
  flankSwitches: [{ switchId: '', branch: '', releaseAt: 0 }],
  flankSignals: [{ signalId: '', releaseAt: 0 }],
};

function addLocomotive(
  known: Record<string, Vehicle>,
  s: GameState,
  base: GameState,
  service: { locomotiveId: unknown },
  line: ServiceLine,
) {
  const v = assignedLocomotive(s, base.vehicles, service.locomotiveId, line);
  known[v.id] = v;
}

function knownFleet(s: GameState, base: GameState) {
  const knownVehicles = { ...base.vehicles };
  knownFreightFleet(knownVehicles, s, base);
  knownPassengerFleet(knownVehicles, s, base);
  Object.assign(knownVehicles, pickupFleet(s), loanFleet(s));
  for (const service of THROUGH_SERVICES) {
    if (!s[service]) continue;
    addLocomotive(knownVehicles, s, base, s[service], lineFor(s, service));
    Object.assign(
      knownVehicles,
      knownThroughFleet(s, base, service, knownVehicles),
    );
  }
  if (s.expressGoods && s.expressGoods.phase !== 'announced') {
    const plan = freightPlan(s).express;
    if (!plan) throw Error('Ungültiger Expressgutwagen.');
    const v = expressGoodsWagon(plan);
    knownVehicles[v.id] = v;
  }
  for (const p of Array.isArray(s.purchases) ? s.purchases : [])
    if ((p?.visit !== null || p?.pickup) && offerFor(p?.model)) {
      const v = purchasedVehicle(p);
      knownVehicles[v.id] = v;
    }
  return knownVehicles;
}

function loanFleet(s: GameState) {
  return Object.fromEntries(
    Object.values(s.vehicles)
      .filter((v) => v?.loan && stationById(s.network, v.loan))
      .map((v) => rescueEngine(v.loan!))
      .map((v) => [v.id, v]),
  );
}

function knownThroughFleet(
  s: GameState,
  base: GameState,
  service: ThroughServiceId,
  known: Record<string, Vehicle>,
) {
  const train = throughPlan(base, service, s.vehicles);
  if (!train.pool) return throughVehicles(train);
  const t = s[service]!;
  const models = new Set(
    throughWagonIds(train).map((id) => s.vehicles[id]?.model),
  );
  const cars = goodsCars(
    train,
    s.seed,
    t.visit,
    throughBrakeRule(base, service),
    known[t.locomotiveId as string],
    models.has(wagonClassByKey(train.pool.tank.key)!.model),
    models.has(wagonClassByKey(train.pool.coal.key)!.model),
  );
  return throughVehicles(train, cars);
}

function knownFreightFleet(
  knownVehicles: Record<string, Vehicle>,
  s: GameState,
  base: GameState,
) {
  if (s.freight) {
    if (
      !Number.isInteger(s.freight.visit) ||
      s.freight.visit < 1 ||
      s.freight.visit > 10000 ||
      !Array.isArray(s.freight.history)
    )
      throw Error('Ungültiger Übergabeumlauf.');
    for (let i = 1; i <= s.freight.visit; i++)
      Object.assign(knownVehicles, fleetForVisit(s, i));
    const baggage = freightBaggage(s);
    knownVehicles[baggage.id] = baggage;
    addLocomotive(knownVehicles, s, base, s.freight, lineFor(s, 'freight'));
  }
}

function knownFormationWagons(s: GameState) {
  const f = s.passenger?.formation;
  if (!shape(f, { name: '', locomotive: '', wagons: [''] })) return null;
  if (!f!.wagons.length || !f!.wagons.every(wagonClassByKey)) return null;
  return Object.fromEntries(formationWagons(s, f!).map((v) => [v.id, v]));
}

function knownPassengerFleet(
  knownVehicles: Record<string, Vehicle>,
  s: GameState,
  base: GameState,
) {
  if (s.passenger) {
    Object.assign(knownVehicles, knownFormationWagons(s) ?? passengerStock(s));
    addLocomotive(knownVehicles, s, base, s.passenger, lineFor(s, 'passenger'));
    if (s.counterPassenger) {
      Object.assign(knownVehicles, counterWagons(s));
      addLocomotive(
        knownVehicles,
        s,
        base,
        s.counterPassenger,
        lineFor(s, 'passenger'),
      );
    }
  }
}

function matchScheduledSpecial(base: GameState, saved: GameState) {
  const run = base.scheduledRuns?.find((r) => r.service === 'special');
  if (!run) return;
  const plan = throughPlan(base, 'special', saved.vehicles);
  if (plan.cars === throughPlan(base, 'special').cars) return;
  const consist = base.consists.find((c) => c.id === run.consistId)!;
  const cars = throughVehicles(plan);
  consist.vehicleIds = [consist.vehicleIds[0], ...Object.keys(cars)];
  Object.assign(base.vehicles, cars);
}
export function createSaveContext(
  value: GameState,
  id: StationKey,
): SaveContext {
  const s = structuredClone(value);
  const base = startStation(id, s.scheduledRuns !== undefined);
  matchScheduledSpecial(base, s);
  validateServices(s, base);
  s.switchDefaults = base.switchDefaults;
  return { s, base, knownVehicles: knownFleet(s, base) };
}

function vehicleTemplates(knownVehicles: Record<string, Vehicle>) {
  return Object.fromEntries(
    Object.entries(knownVehicles).map(([id, v]) => {
      const copy: Partial<typeof v> = { ...v };
      delete copy.destination;
      delete copy.orderId;
      return [id, copy];
    }),
  );
}

const economyTemplate = {
  industries: [
    {
      id: '',
      stores: [{ commodity: '', amount: 0, produced: 0, consumed: 0 }],
      recipes: [{ running: false, elapsed: 0, status: '' }],
    },
  ],
  demands: [
    {
      id: '',
      industryId: '',
      commodity: '',
      kind: '',
      amount: 0,
      createdAt: 0,
      status: '',
      closedAt: null,
    },
  ],
  transports: [
    {
      id: '',
      demandId: '',
      from: '',
      to: '',
      commodity: '',
      amount: 0,
      assigned: 0,
      loaded: 0,
      delivered: 0,
      createdAt: 0,
      cancelled: false,
      status: '',
      closedAt: null,
    },
  ],
  nextId: 0,
  planAt: 0,
};
const orderTemplate = {
  id: '',
  vehicleId: '',
  transportId: '',
  from: '',
  to: '',
  site: '',
  operation: '',
  commodity: '',
  amount: 0,
  duration: 0,
  remaining: 0,
  phase: '',
};

const consistTemplate = {
  id: '',
  vehicleIds: [''],
  path: [{ edgeId: '', direction: 1 }],
  head: 0,
  target: null,
  speed: 0,
  acceleration: 0,
  stopReason: '',
  status: '',
  movementMode: '',
};
const networkTemplate = {
  switches: [{ id: '', active: '', branches: [''] }],
  signals: [{ id: '', enabled: false }],
};

export function validateStructure({ s, base, knownVehicles }: SaveContext) {
  const template = {
    ...base,
    economy: economyTemplate,
    vehicles: vehicleTemplates(knownVehicles),
    orders: [orderTemplate],
    network: networkTemplate,
    consists: [consistTemplate],
    events: [{ id: 0, time: 0, message: '', kind: '' }],
    reservations: [reservationTemplate],
    preparedRoutes: [{}],
    lineBlocks: [{ id: '', direction: '' }],
    timetable: {},
    ledger: {},
    purchases: [{ id: '', model: '', serial: 0, time: 0 }],
    workshop: { queue: [''], sand: 0 },
    shunting: [{}],
    shuntPermits: [{ consistId: '', markerId: '', passed: false }],
    transfers: {
      serial: 0,
      drafts: [{}],
      wagonRequests: [{}],
      trips: [{}],
      pickups: [{}],
      wagonDestinations: {},
      parkedWagons: [{}],
    },
  };
  if (!shape(s, template)) throw Error('Unvollständiger Spielstand.');
}

export function validateNetwork({ s, base }: SaveContext) {
  if (JSON.stringify(s.network) === JSON.stringify(base.network)) return;
  const copy = structuredClone(s.network);
  for (const sw of copy.switches) {
    const original = base.network.switches.find((x) => x.id === sw.id);
    if (!original || !sw.branches.includes(sw.active))
      throw Error('Ungültige Weiche.');
    sw.active = original.active;
  }
  copy.signals = copy.signals.map((signal, i) => {
    const reference = base.network.signals[i];
    if (!reference || reference.id !== signal.id)
      throw Error('Unbekanntes Signal.');
    if (!Object.keys(reference).every((key) => Object.hasOwn(signal, key)))
      throw Error('Unvollständiges Signal.');
    return { ...reference, ...signal, enabled: reference.enabled };
  });
  if (JSON.stringify(copy) !== JSON.stringify(base.network))
    throw Error('Unbekannte Gleisnetzversion.');
}

function validRadio(radio: DomainEvent['radio']) {
  return (
    !radio ||
    (['driver', 'dispatcher', 'industry', 'inspector'].includes(radio.role) &&
      typeof radio.from === 'string' &&
      (radio.speaker === undefined || isCharacter(radio.speaker)) &&
      (radio.line === undefined || isVoiceLine(radio.line)) &&
      (radio.notice === undefined || radio.notice === true) &&
      Array.isArray(radio.targets) &&
      radio.targets.every(
        (t) =>
          ['vehicle', 'signal', 'industry'].includes(t.kind) &&
          typeof t.id === 'string',
      ))
  );
}

function validEvent(e: DomainEvent, nextId: number) {
  return (
    ['info', 'success', 'warning'].includes(e.kind) &&
    Number.isInteger(e.id) &&
    e.id < nextId &&
    validRadio(e.radio)
  );
}

export function validateParameters({ s }: SaveContext) {
  if (
    !['automatic', 'manual'].includes(s.interlockingMode) ||
    ![1, 2, 4, 8].includes(s.speed) ||
    s.time < 0 ||
    !Number.isInteger(s.seed) ||
    !Number.isInteger(s.nextId) ||
    ![
      s.trainNumbers.day,
      ...SERVICES.map((service) => s.trainNumbers[service]),
    ].every((n) => Number.isInteger(n) && n >= 0) ||
    !s.events.length ||
    !Number.isInteger(s.radioClearedAt) ||
    s.radioClearedAt < -1 ||
    s.radioClearedAt >= s.nextId ||
    s.events.some((e) => !validEvent(e, s.nextId))
  )
    throw Error('Ungültige Simulationsparameter.');
}
