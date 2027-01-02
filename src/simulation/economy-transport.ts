import type {
  CargoDemand,
  GameState,
  IndustryId,
  TransportOrder,
  TransportStatus,
} from '../shared/types';
import { CANCEL_COOLDOWN, demandMatched } from './economy-demand';
import {
  EPSILON,
  available,
  acceptance,
  freeCapacity,
  nextEconomyId,
  routeAllowed,
} from './economy-state';
import { fillable } from './wagon-fill';
import { activeIndustries, industry, MIN_LOT } from './industries';

type Partner = { id: IndustryId; amount: number };

function best(candidates: Partner[]) {
  return candidates
    .filter((c) => c.amount > EPSILON)
    .reduce<Partner | null>(
      (a, c) => (!a || c.amount > a.amount ? c : a),
      null,
    );
}

function recentlyCancelled(s: GameState, d: CargoDemand, other: IndustryId) {
  const { from, to } = route(d, other);
  return s.economy.transports.some((t) => {
    if (!t.cancelled || t.from !== from || t.to !== to) return false;
    const origin = s.economy.demands.find((x) => x.id === t.demandId);
    return (
      t.commodity === d.commodity &&
      origin?.closedAt != null &&
      s.time < origin.closedAt + CANCEL_COOLDOWN
    );
  });
}

function partner(s: GameState, d: CargoDemand): Partner | null {
  const others = activeIndustries(s).filter(
    (i) =>
      (d.kind === 'receive'
        ? routeAllowed(i.id, d.industryId, s, d.commodity)
        : routeAllowed(d.industryId, i.id, s, d.commodity)) &&
      !recentlyCancelled(s, d, i.id) &&
      i.stores.some(
        (x) =>
          x.commodity === d.commodity &&
          x.role === (d.kind === 'receive' ? 'output' : 'input'),
      ),
  );
  const offers = (amount: typeof available) =>
    best(
      others.map((i) => ({ id: i.id, amount: amount(s, i.id, d.commodity) })),
    );
  return d.kind === 'receive'
    ? offers(available)
    : (offers(freeCapacity) ?? offers(acceptance));
}

function route(d: CargoDemand, other: IndustryId) {
  return d.kind === 'receive'
    ? { from: other, to: d.industryId }
    : { from: d.industryId, to: other };
}

function lotSize(s: GameState, d: CargoDemand, p: Partner) {
  const open = d.amount - demandMatched(s, d);
  const { from, to } = route(d, p.id);
  const free = Math.min(
    open,
    available(s, from, d.commodity),
    acceptance(s, to, d.commodity),
  );
  if (!industry(from, s).external) return free > EPSILON ? free : 0;
  const amount = Math.floor(free + EPSILON);
  return amount >= MIN_LOT || (amount > 0 && amount >= open - EPSILON)
    ? amount
    : 0;
}

function activeTransport(s: GameState, d: CargoDemand, p: Partner) {
  const { from, to } = route(d, p.id);
  return s.economy.transports.find(
    (t) =>
      t.demandId === d.id &&
      t.from === from &&
      t.to === to &&
      t.commodity === d.commodity &&
      !t.cancelled &&
      !finished(t),
  );
}

function addTransport(
  s: GameState,
  d: CargoDemand,
  p: Partner,
  amount: number,
) {
  const existing = activeTransport(s, d, p);
  if (existing) {
    existing.amount += amount;
    return;
  }
  createTransport(s, d, p.id, amount);
}

export function createTransport(
  s: GameState,
  d: CargoDemand,
  other: IndustryId,
  amount: number,
) {
  const transport: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId: d.id,
    ...route(d, other),
    commodity: d.commodity,
    amount,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'open',
    closedAt: null,
  };
  s.economy.transports.push(transport);
  return transport;
}

function matchDemand(s: GameState, d: CargoDemand) {
  const p = partner(s, d);
  if (!p) return;
  const amount = lotSize(s, d, p);
  if (amount > 0) addTransport(s, d, p, amount);
}

export function matchDemands(s: GameState) {
  for (const d of s.economy.demands)
    if (d.status === 'open' && d.amount - demandMatched(s, d) > EPSILON)
      matchDemand(s, d);
}

function computeStatus(t: TransportOrder): TransportStatus {
  if (t.cancelled) return 'cancelled';
  if (finished(t)) return 'fulfilled';
  if (t.delivered > EPSILON) return 'partial';
  if (t.loaded > EPSILON) return 'inTransit';
  return t.assigned > EPSILON ? 'dispatched' : 'open';
}

export function finished(t: TransportOrder) {
  return !t.awaiting && t.delivered >= t.amount - EPSILON;
}

export function updateTransports(s: GameState) {
  for (const t of s.economy.transports) {
    if (s.orders.some((o) => o.transportId === t.id && fillable(o)))
      t.awaiting = true;
    else delete t.awaiting;
    t.status = computeStatus(t);
    if (t.closedAt === null && finished(t)) t.closedAt = s.time;
  }
}

export const transportLabels: Record<TransportStatus, string> = {
  open: 'Offen · Ware reserviert',
  dispatched: 'Disponiert',
  inTransit: 'In Transport',
  partial: 'Teilweise erfüllt',
  fulfilled: 'Erfüllt',
  cancelled: 'Abgebrochen',
};
