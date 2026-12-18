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
import { createWorld, passengerFleet } from '../simulation/world';
import { formationWagons } from '../simulation/passenger-formation';
import { wagonClassByKey } from '../simulation/service-formation';
import {
  assignedLocomotive,
  serviceLines,
  THROUGH_SERVICES,
  type ServiceLine,
} from '../simulation/train-services';
import { throughFleet, throughWagonIds } from '../simulation/through-fleet';
import { throughBrakeRule } from '../simulation/through-formation';
import { goodsCars } from '../simulation/through-pool';
import {
  freightBaggage,
  visitingFleet,
  freightSpecsAt,
} from '../simulation/freight-fleet';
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
  Object.assign(knownVehicles, pickupFleet(s));
  for (const service of THROUGH_SERVICES) {
    if (!s[service]) continue;
    addLocomotive(knownVehicles, s, base, s[service], serviceLines[service]);
    Object.assign(
      knownVehicles,
      knownThroughFleet(s, base, service, knownVehicles),
    );
  }
  if (s.expressGoods && s.expressGoods.phase !== 'announced') {
    const v = expressGoodsWagon();
    knownVehicles[v.id] = v;
  }
  for (const p of Array.isArray(s.purchases) ? s.purchases : [])
    if ((p?.visit !== null || p?.pickup) && offerFor(p?.model)) {
      const v = purchasedVehicle(p);
      knownVehicles[v.id] = v;
    }
  return knownVehicles;
}

function knownThroughFleet(
  s: GameState,
  base: GameState,
  service: ThroughServiceId,
  known: Record<string, Vehicle>,
) {
  if (service !== 'goods') return throughFleet(service);
  const t = s.goods!;
  const models = new Set(
    throughWagonIds(service).map((id) => s.vehicles[id]?.model),
  );
  const cars = goodsCars(
    s.seed,
    t.visit,
    throughBrakeRule(base),
    known[t.locomotiveId as string],
    models.has(wagonClassByKey('kessel')!.model),
    models.has(wagonClassByKey('omku')!.model),
  );
  return throughFleet(service, cars);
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
      Object.assign(
        knownVehicles,
        visitingFleet(freightSpecsAt(s, i), i, s.seed),
      );
    const baggage = freightBaggage();
    knownVehicles[baggage.id] = baggage;
    addLocomotive(knownVehicles, s, base, s.freight, serviceLines.freight);
  }
}

function knownFormationWagons(s: GameState) {
  const f = s.passenger?.formation;
  if (!shape(f, { name: '', locomotive: '', wagons: [''] })) return {};
  if (!f!.wagons.length || !f!.wagons.every(wagonClassByKey)) return {};
  return Object.fromEntries(formationWagons(s.seed, f!).map((v) => [v.id, v]));
}

function knownPassengerFleet(
  knownVehicles: Record<string, Vehicle>,
  s: GameState,
  base: GameState,
) {
  if (s.passenger) {
    Object.assign(knownVehicles, passengerFleet(base.vehicles));
    Object.assign(knownVehicles, knownFormationWagons(s));
    addLocomotive(knownVehicles, s, base, s.passenger, serviceLines.passenger);
    if (s.counterPassenger) {
      Object.assign(knownVehicles, counterWagons(base.vehicles, s.seed));
      addLocomotive(
        knownVehicles,
        s,
        base,
        s.counterPassenger,
        serviceLines.passenger,
      );
    }
  }
}

export function createSaveContext(value: unknown): SaveContext {
  const base = createWorld();
  const s = structuredClone(value) as GameState;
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

function networkTemplate(base: GameState) {
  return {
    ...base.network,
    turnouts: base.network.turnouts.map((t) => ({ ...t, clearance: {} })),
    signals: base.network.signals.map((s) => ({
      id: s.id,
      name: s.name,
      kind: s.kind,
      position: s.position,
      interlockingId: s.interlockingId,
      enabled: s.enabled,
    })),
  };
}

export function validateStructure({ s, base, knownVehicles }: SaveContext) {
  const template = {
    ...base,
    vehicles: vehicleTemplates(knownVehicles),
    orders: [orderTemplate],
    network: networkTemplate(base),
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
  for (const signal of copy.signals) {
    const reference = base.network.signals.find((x) => x.id === signal.id);
    if (!reference) throw Error('Unbekanntes Signal.');
    signal.enabled = reference.enabled;
  }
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
      s.trainNumbers.passenger,
      s.trainNumbers.freight,
      s.trainNumbers.express,
      s.trainNumbers.rapid,
      s.trainNumbers.goods,
      s.trainNumbers.special,
    ].every((n) => Number.isInteger(n) && n >= 0) ||
    !s.events.length ||
    !Number.isInteger(s.radioClearedAt) ||
    s.radioClearedAt < -1 ||
    s.radioClearedAt >= s.nextId ||
    s.events.some((e) => !validEvent(e, s.nextId))
  )
    throw Error('Ungültige Simulationsparameter.');
}
