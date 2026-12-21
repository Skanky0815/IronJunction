import type {
  CargoDemand,
  Commodity,
  DemandKind,
  GameState,
  IndustryId,
} from '../shared/types';
import {
  EPSILON,
  available,
  inboundTo,
  nextEconomyId,
  stock,
} from './economy-state';
import {
  HOUR,
  activeIndustries,
  MIN_LOT,
  type StoreConfig,
} from './industries';

export const CANCEL_COOLDOWN = HOUR;

export function demandTransports(s: GameState, d: CargoDemand) {
  return s.economy.transports.filter((t) => t.demandId === d.id);
}

export function demandMatched(s: GameState, d: CargoDemand) {
  return demandTransports(s, d).reduce((sum, t) => sum + t.amount, 0);
}

export function demandDelivered(s: GameState, d: CargoDemand) {
  return demandTransports(s, d).reduce((sum, t) => sum + t.delivered, 0);
}

function blockedByDemand(
  s: GameState,
  id: IndustryId,
  commodity: Commodity,
  kind: DemandKind,
) {
  return s.economy.demands.some(
    (d) =>
      d.industryId === id &&
      d.commodity === commodity &&
      d.kind === kind &&
      (d.status === 'open' ||
        (d.status === 'cancelled' &&
          d.closedAt !== null &&
          s.time < d.closedAt + CANCEL_COOLDOWN)),
  );
}

export function addDemand(
  s: GameState,
  industryId: IndustryId,
  commodity: Commodity,
  kind: DemandKind,
  amount: number,
) {
  const demand: CargoDemand = {
    id: nextEconomyId(s, 'B'),
    industryId,
    commodity,
    kind,
    amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  };
  s.economy.demands.push(demand);
  return demand;
}

function receiveAmount(s: GameState, id: IndustryId, x: StoreConfig) {
  const covered = stock(s, id, x.commodity) + inboundTo(s, id, x.commodity);
  if (covered >= x.minimum) return 0;
  return Math.floor(Math.min(x.target, x.capacity) - covered);
}

function dispatchAmount(s: GameState, id: IndustryId, x: StoreConfig) {
  const free = available(s, id, x.commodity);
  return free >= x.target ? Math.floor(free) : 0;
}

function planStore(
  s: GameState,
  id: IndustryId,
  external: boolean,
  x: StoreConfig,
  match: () => void,
) {
  const kind: DemandKind = x.role === 'input' ? 'receive' : 'dispatch';
  if (kind === 'dispatch' && (external || x.target <= 0)) return;
  if (blockedByDemand(s, id, x.commodity, kind)) return;
  const amount =
    kind === 'receive' ? receiveAmount(s, id, x) : dispatchAmount(s, id, x);
  if (amount < MIN_LOT) return;
  addDemand(s, id, x.commodity, kind, amount);
  match();
}

export function planDemands(s: GameState, match: () => void) {
  for (const config of activeIndustries(s))
    for (const x of config.stores)
      planStore(s, config.id, config.external, x, match);
}

export function closeDemands(s: GameState) {
  for (const d of s.economy.demands) {
    if (d.status !== 'open') continue;
    if (demandDelivered(s, d) >= d.amount - EPSILON) {
      d.status = 'fulfilled';
      d.closedAt = s.time;
    }
  }
}
