import { workVariant } from '../shared/work-wagon-variants';
import type { Railway } from '../shared/railways';
import { finishedLocomotive, finishedWagon } from './finished-vehicles';
import type { GameState, Purchase, Vehicle } from '../shared/types';
import { emit } from './engine-events';
import { book } from './ledger';
import { locomotiveClasses, type LocomotiveClass } from './locomotive-classes';
import { MAINTENANCE } from './maintenance';
import { OWN_FLEET, costFields, vehicleCosts } from './prices';
import { COUPLER_GAP } from './track';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import { STANDARD_LIVERY } from './vehicle-variants';
import { wagonClasses, type WagonClass } from './wagon-classes';
import { wagonVehicle, loadKind } from './wagon-vehicles';

export type Offer = {
  suppliers: readonly Railway[];
  model: string;
  kind: Vehicle['kind'];
  label: string;
  price: number;
  upkeep: number;
};

function offer(
  { model, suppliers }: LocomotiveClass | WagonClass,
  kind: Vehicle['kind'],
  label: string,
): Offer {
  const { purchase, upkeep } = vehicleCosts(model, kind);
  return { model, kind, label, price: purchase, upkeep, suppliers };
}

const PERSON_OFFERS = [
  'ab3',
  'b3',
  'bc3',
  'c3',
  'd3',
  'pw3',
  'pw4u',
  'pw4',
  'pw',
  'pwpost',
  'post',
  'post4u',
  'cc',
  'abc4',
  'ab4',
  'ab4u',
  'b4u',
  'bc4u',
  'c4u',
];

export function offers(): Offer[] {
  return [
    ...locomotiveClasses
      .filter((c) => finishedLocomotive(c) && c.categories.length)
      .map((c) => offer(c, 'locomotive', `${c.short} · ${c.name}`)),
    ...wagonClasses
      .filter(
        (c) =>
          finishedWagon(c) &&
          ((c.group === 'Güter' &&
            (c.goods?.length ||
              c.key === 'pwg' ||
              c.pattern === 'A8' ||
              workVariant(c.key))) ||
            PERSON_OFFERS.includes(c.key)),
      )
      .map((c) =>
        offer(
          c,
          c.group === 'Person' ? 'coach' : 'wagon',
          c.key === 'x'
            ? 'X · Arbeitswagen ohne Bremsstand'
            : `${c.mark} · ${c.name}`,
        ),
      ),
  ];
}

export function offerFor(model: string) {
  return offers().find((o) => o.model === model) ?? null;
}

export function purchaseReason(
  s: GameState,
  model: string,
  administration?: Railway,
) {
  if (
    s.network.stations?.[0]?.navigation?.timetable === 'runs' &&
    !s.westhafenRuns?.some((r) => r.service === 'goods')
  )
    return 'Für die Anlieferung muss der Güterfahrplan aktiv sein.';
  const o = offerFor(model);
  if (!o) return 'Diese Bauart wird nicht angeboten.';
  if (administration !== undefined && !o.suppliers.includes(administration))
    return 'Diese Verwaltung bietet die Bauart nicht an.';
  if (s.ledger.balance < o.price) return 'Kassenbestand reicht nicht.';
  return null;
}

function traction(c: LocomotiveClass) {
  return {
    length: c.length,
    weight: c.weight,
    fuel: c.fuel,
    water: c.water,
    sand: c.sand,
    power: c.power,
    tractiveEffort: c.tractiveEffort ?? 0,
    maxSpeed: c.maxSpeed,
  };
}

function locomotive(c: LocomotiveClass, p: Purchase): Vehicle {
  return {
    id: p.id,
    number: `${c.short} · ${7100 + p.serial}`,
    kind: 'locomotive',
    administration: c.administration,
    model: c.model,
    ...traction(c),
    load: 0,
    capacity: 0,
    cargo: 'Leer',
    condition: 100,
    mileage: 0,
    operatingHours: 0,
    maintenanceInterval: MAINTENANCE.hours,
    maintained: { hours: 0, mileage: 0 },
    ...costFields(c.model, 'locomotive'),
    owner: OWN_FLEET,
    destination: null,
    orderId: null,
    facing: 1,
    brakeCab: false,
    livery: STANDARD_LIVERY,
    weathering: 0,
  };
}

function wagon(c: WagonClass, p: Purchase): Vehicle {
  const v = wagonVehicle(c, {
    administration: p.administration,
    id: p.id,
    number: `${c.mark} ${43100 + p.serial}`,
    owner: OWN_FLEET,
  });
  return { ...v, kind: loadKind(c) };
}

export function purchasedVehicle(p: Purchase): Vehicle {
  const loco = locomotiveClasses.find((c) => c.model === p.model);
  if (loco) return locomotive(loco, p);
  const goods = wagonClasses.find((c) => c.model === p.model);
  if (!goods) throw Error(`Unbekannte Bauart ${p.model}.`);
  return wagon(goods, p);
}

export function buyVehicle(
  s: GameState,
  model: string,
  administration?: Railway,
) {
  const reason = purchaseReason(s, model, administration);
  if (reason) throw Error(reason);
  const p = order(s, model, administration);
  s.purchases.push(p);
  const v = purchasedVehicle(p);
  book(
    s,
    'Beschaffung',
    -v.purchaseCost,
    `${v.number} gekauft`,
    `kauf:${p.id}`,
  );
  emit(
    s,
    s.westhafenRuns
      ? `${v.number} gekauft. Lieferung mit dem nächsten passenden Dg auf G5.`
      : `${v.number} gekauft. Anlieferung mit der nächsten Übergabe aus Lindenau.`,
    'success',
  );
}

function order(
  s: GameState,
  model: string,
  administration?: Railway,
): Purchase {
  const serial = s.purchases.length + 1;
  return {
    id: `kauf-${serial}`,
    model,
    serial,
    time: s.time,
    visit: null,
    pickup: null,
    administration: administration ?? offerFor(model)!.suppliers[0],
  };
}

export function pendingPurchases(s: GameState) {
  return s.purchases.filter((p) => p.visit === null && !p.pickup);
}

export function deliverPurchases(
  s: GameState,
  visit: number,
  trainLength: number,
  limit: number,
  count = Infinity,
) {
  const delivered: string[] = [];
  let length = trainLength;
  for (const p of pendingPurchases(s).slice(0, count)) {
    const v = purchasedVehicle(p);
    if (
      length + COUPLER_GAP + v.length >
      Math.min(limit, MAX_VISITING_TRAIN_LENGTH)
    )
      break;
    length += COUPLER_GAP + v.length;
    s.vehicles[v.id] = v;
    p.visit = visit;
    delivered.push(v.id);
  }
  return delivered;
}
