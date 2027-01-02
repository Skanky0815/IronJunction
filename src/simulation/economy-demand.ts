import type {
  CargoDemand,
  Commodity,
  DemandKind,
  GameState,
  IndustryId,
} from '../shared/types';
import {
  EPSILON,
  dispatchSite,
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

function coolingDown(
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
      d.status === 'cancelled' &&
      d.closedAt !== null &&
      s.time < d.closedAt + CANCEL_COOLDOWN,
  );
}

function awaitingDelivery(s: GameState, id: IndustryId, commodity: Commodity) {
  return s.economy.demands.some(
    (d) =>
      d.status === 'open' &&
      d.kind === 'receive' &&
      d.industryId === id &&
      d.commodity === commodity,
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

function collecting(s: GameState, d: CargoDemand) {
  const transports = demandTransports(s, d);
  return (
    d.amount - demandMatched(s, d) > EPSILON ||
    transports.some((t) => t.awaiting || t.amount - t.assigned > EPSILON)
  );
}

function openDispatches(s: GameState, id: IndustryId, commodity: Commodity) {
  return s.economy.demands.filter(
    (d) =>
      d.status === 'open' &&
      d.kind === 'dispatch' &&
      d.industryId === id &&
      d.commodity === commodity,
  );
}

function planDispatch(
  s: GameState,
  id: IndustryId,
  x: StoreConfig,
  match: () => void,
) {
  const open = openDispatches(s, id, x.commodity);
  const current = open.find((d) => collecting(s, d));
  const free = available(s, id, x.commodity);
  if (current) {
    const amount = demandMatched(s, current) + free;
    if (amount > EPSILON) current.amount = amount;
    return match();
  }
  if (x.target <= 0 || free <= EPSILON) return;
  if (coolingDown(s, id, x.commodity, 'dispatch')) return;
  addDemand(s, id, x.commodity, 'dispatch', free);
  match();
}

function planStore(
  s: GameState,
  id: IndustryId,
  external: boolean,
  x: StoreConfig,
  match: () => void,
) {
  if (x.role === 'output') {
    if (!external) planDispatch(s, id, x, match);
    return;
  }
  if (awaitingDelivery(s, id, x.commodity)) return;
  if (coolingDown(s, id, x.commodity, 'receive')) return;
  const amount = receiveAmount(s, id, x);
  if (amount < MIN_LOT) return;
  addDemand(s, id, x.commodity, 'receive', amount);
  match();
}

export function planDemands(s: GameState, match: () => void) {
  for (const config of activeIndustries(s))
    for (const x of config.stores)
      if (dispatchSite(s, config, x.commodity))
        planStore(s, config.id, config.external, x, match);
  if (!s.region) return;
  const sites = activeIndustries(s);
  for (const site of sites) {
    if (site.external) continue;
    for (const x of site.stores)
      if (
        x.role === 'output' &&
        sites.some((i) =>
          i.stores.some((y) => y.tradeOutlet && y.commodity === x.commodity),
        )
      )
        planDispatch(s, site.id, { ...x, target: x.capacity }, match);
  }
}

export function closeDemands(s: GameState) {
  for (const d of s.economy.demands) {
    if (d.status !== 'open') continue;
    if (demandTransports(s, d).some((t) => t.awaiting)) continue;
    if (demandDelivered(s, d) >= d.amount - EPSILON) {
      d.status = 'fulfilled';
      d.closedAt = s.time;
    }
  }
}
