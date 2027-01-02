import { linkedPartner } from './linked-trip';
import { freightPlan } from './level-freight';
import type {
  FreightWagonSpec,
  GameState,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { idleWagons, unassigned, wagonAllowed } from './economy-assign';
import { wagonAmount } from './economy-wagons';
import { plannedFor } from './wagon-fill';
import { EPSILON, stock, storeState } from './economy-state';
import { industry } from './industries';
import { finishedWagon } from './finished-vehicles';
import {
  cabVariant,
  cargoSpec,
  wagonClasses,
  wagonSpec,
} from './wagon-classes';
import {
  rollVariant,
  variantHash,
  wagonVariantOptions,
} from './vehicle-variants';
import { transferFleet } from './freight-fleet';
import { COUPLER_GAP } from './track';

export const MIN_PLANNED_LOAD = 1;

export type PlannedFreightWagon = {
  spec: FreightWagonSpec;
  transportId: string;
  amount: number;
  operation: 'load' | 'unload';
};
type Planning = {
  s: GameState;
  visit: number | string;
  length: number;
  limit: number;
  wagons: PlannedFreightWagon[];
  classKey?: string;
  maxWagons: number;
};
type Candidate = { spec: FreightWagonSpec; capacity: number; length: number };

function brakeLength(c: (typeof wagonClasses)[number], fallback: number) {
  const alternative = wagonClasses.find(
    (other) => other.key === c.brakeAlternative,
  );
  return alternative?.length ?? cabVariant(c)?.length ?? fallback;
}

function candidates(p: Planning, t: TransportOrder): Candidate[] {
  return wagonClasses
    .filter((c) => finishedWagon(c) && (!p.classKey || c.key === p.classKey))
    .flatMap((c) => {
      const cargo = cargoSpec(c.model, t.commodity);
      if (!cargo) return [];
      const key = `${p.visit}-${p.wagons.length}-${c.key}`;
      const variant = rollVariant(wagonVariantOptions(c), key, p.s.seed);
      const dimensions = wagonSpec(c.model, variant.brakeCab);
      return Math.max(dimensions.length, brakeLength(c, dimensions.length)) +
        COUPLER_GAP +
        p.length <=
        p.limit + EPSILON
        ? [
            {
              spec: { classKey: c.key, brakeCab: variant.brakeCab },
              capacity: Math.min(c.capacity, cargo.amount),
              length: Math.max(
                dimensions.length,
                brakeLength(c, dimensions.length),
              ),
            },
          ]
        : [];
    });
}

function canServe(p: Planning, t: TransportOrder) {
  const site = industry(t.from, p.s).external
    ? industry(t.to, p.s)
    : industry(t.from, p.s);
  const operation = industry(t.from, p.s).external ? 'unload' : 'load';
  return (
    !!site.siding &&
    (!site.loadingFacility ||
      site.loadingFacility.operations.includes(operation))
  );
}

function planTransport(p: Planning, t: TransportOrder) {
  if (t.cancelled || !canServe(p, t)) return;
  let remaining = Math.min(unassigned(t), stock(p.s, t.from, t.commodity));
  while (
    remaining >= MIN_PLANNED_LOAD - EPSILON &&
    p.wagons.length < p.maxWagons
  ) {
    const eligible = candidates(p, t);
    if (!eligible.length) return;
    const roll = variantHash(
      `${p.visit}-${p.wagons.length}`,
      p.s.seed,
      'freight-wagon',
    );
    const selected = eligible[Math.floor(roll * eligible.length)];
    const amount = Math.min(remaining, selected.capacity);
    p.wagons.push({
      spec: selected.spec,
      transportId: t.id,
      amount,
      operation: industry(t.from, p.s).external ? 'unload' : 'load',
    });
    p.length += selected.length + COUPLER_GAP;
    remaining -= amount;
    const store = storeState(p.s, t.from, t.commodity)!;
    store.amount -= amount;
  }
}

export function planFreightWagons(
  s: GameState,
  visit: number | string,
  length: number,
  limit: number,
  serves: (t: TransportOrder) => boolean = (t) =>
    !linkedPartner(s, t.to) &&
    (!industry(t.from, s).external || t.from === freightPlan(s).handover),
  options?: { classKey: string; maxWagons: number },
) {
  if (s.region) return [];
  const copy = structuredClone(s);
  reserveLocalStock(copy);
  const p: Planning = {
    s: copy,
    visit,
    length,
    limit,
    wagons: [],
    classKey: options?.classKey,
    maxWagons: options?.maxWagons ?? transferFleet(s).maxWagons,
  };
  const transports = copy.economy.transports.filter(serves);
  const incoming = transports.filter((t) => industry(t.from, s).external);
  const outgoing = transports.filter((t) => !industry(t.from, s).external);
  for (const t of [...incoming, ...outgoing]) planTransport(p, t);
  return p.wagons;
}

function localCapacity(s: GameState, t: TransportOrder, free: Set<Vehicle>) {
  if (industry(t.from, s).external) return 0;
  let covered = 0;
  const required = unassigned(t) - plannedFor(s, t);
  for (const wagon of free) {
    if (required - covered <= EPSILON) break;
    if (!wagonAllowed(s, t, wagon)) continue;
    const amount = Math.min(required - covered, wagonAmount(wagon, t));
    if (amount <= EPSILON) continue;
    covered += amount;
    free.delete(wagon);
  }
  return covered;
}

function reserveLocalStock(draft: GameState) {
  const free = new Set(idleWagons(draft));
  for (const t of draft.economy.transports) {
    const local = localCapacity(draft, t, free);
    t.amount -= local;
    const store = storeState(draft, t.from, t.commodity);
    if (store)
      store.amount = Math.max(
        0,
        store.amount - Math.max(0, t.assigned - t.loaded) - local,
      );
  }
}
