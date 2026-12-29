import { exchangeYard } from './level-shunting';
import { freightPlan } from './level-freight';

import { bulkGoods } from './bulk-goods';
import { demandMatched } from './economy-demand';
import { plannedFor } from './wagon-fill';
import { updateTransports } from './economy-transport';
import { releaseUnloadedWagons } from './cargo-release';
import type {
  Consist,
  GameState,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { cargoBusy } from './cargo';
import { EPSILON } from './economy-state';
import {
  createWagonOrder,
  syncCargoVehicle,
  wagonAmount,
} from './economy-wagons';
import { automaticConsist } from './freight';
import { industry } from './industries';
import { cargoSpec, wagonClass } from './wagon-classes';
import { wagonLockedForTransfer } from './transfer-wagon-note';

function freeOrder(s: GameState, v: Vehicle) {
  const o = s.orders.find((x) => x.vehicleId === v.id);
  return !o;
}

export function idleWagon(s: GameState, v: Vehicle, c: Consist | undefined) {
  return (
    v.kind === 'wagon' &&
    s.expressGoods?.vehicleId !== v.id &&
    v.load <= EPSILON &&
    !!wagonClass(v.model)?.goods &&
    !!c &&
    !c.offstage &&
    !automaticConsist(s, c) &&
    !cargoBusy(s, c) &&
    !wagonLockedForTransfer(s, v.id) &&
    freeOrder(s, v)
  );
}

function idleWagons(s: GameState) {
  return s.consists
    .flatMap((c) => c.vehicleIds.map((id) => ({ v: s.vehicles[id], c })))
    .filter(({ v, c }) => idleWagon(s, v, c))
    .map(({ v }) => v)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function unassigned(t: TransportOrder) {
  return t.cancelled ? 0 : Math.max(0, t.amount - t.assigned);
}

function needsWagons(s: GameState, t: TransportOrder) {
  return (
    !industry(t.from, s).external && unassigned(t) - plannedFor(s, t) > EPSILON
  );
}

export function wagonAllowed(
  s: GameState,
  t: Pick<TransportOrder, 'to'>,
  v: Vehicle,
) {
  const exchange = exchangeYard(s);
  return (
    !exchange ||
    (t.to === exchange.destination) === exchange.wagons.includes(v.id)
  );
}

function automaticPlan(s: GameState, t: TransportOrder, v: Vehicle) {
  const limit = Math.min(cargoSpec(v.model, t.commodity)!.amount, v.capacity);
  if (freightPlan(s).demand !== 'stock') return undefined;
  if (bulkGoods(t.commodity)) return limit;
  const d = s.economy.demands.find((x) => x.id === t.demandId);
  const unmatched = d ? Math.max(0, d.amount - demandMatched(s, d)) : 0;
  const open = unassigned(t) + unmatched - plannedFor(s, t);
  return Math.min(limit, Math.max(open, wagonAmount(v, t)));
}

function assignTransport(s: GameState, t: TransportOrder) {
  for (const v of idleWagons(s)) {
    if (!needsWagons(s, t)) return;
    if (!wagonAllowed(s, t, v)) continue;
    const amount = wagonAmount(v, t);
    if (amount <= EPSILON) continue;
    const order = createWagonOrder(s, v, t, amount, automaticPlan(s, t, v));
    syncCargoVehicle(v, order, s);
  }
}

export function assignWagons(s: GameState) {
  releaseUnloadedWagons(s);
  for (const t of s.economy.transports)
    if (needsWagons(s, t)) assignTransport(s, t);
}

export function missingWagons(s: GameState, t: TransportOrder) {
  const open = unassigned(t);
  if (open <= EPSILON) return null;
  const models = [...new Set(Object.values(s.vehicles).map((v) => v.model))];
  const fits = models
    .map((m) => ({
      mark: wagonClass(m)?.mark,
      spec: cargoSpec(m, t.commodity),
    }))
    .filter((x) => x.spec)
    .sort((a, b) => b.spec!.amount - a.spec!.amount);
  if (!fits.length) return { count: 1, marks: [] as string[] };
  return {
    count: Math.ceil(open / fits[0].spec!.amount - EPSILON),
    marks: [...new Set(fits.map((f) => f.mark!))],
  };
}

export function scriptedWagonAssignment(s: GameState) {
  return freightPlan(s).assignment === 'automatic';
}

export function reuseUnloadedWagons(s: GameState) {
  if (!releaseUnloadedWagons(s)) return;
  if (scriptedWagonAssignment(s)) assignWagons(s);
  updateTransports(s);
}
