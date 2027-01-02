import { operation } from '../levels/regions/operation';
import type {
  Commodity,
  Economy,
  GameState,
  IndustryId,
  StoreState,
} from '../shared/types';
import { type IndustryConfig, industry, storeConfig } from './industries';

export const EPSILON = 1e-6;

export function initialEconomy(
  time: number,
  configs: IndustryConfig[],
): Economy {
  return {
    industries: configs.map((config) => ({
      id: config.id,
      stores: config.stores.map((x) => ({
        commodity: x.commodity,
        amount: x.initial,
        produced: 0,
        consumed: 0,
      })),
      recipes: config.recipes.map(() => ({
        running: false,
        elapsed: 0,
        status: 'closed' as const,
      })),
    })),
    demands: [],
    transports: [],
    nextId: 1,
    planAt: time,
  };
}

export function industryState(s: GameState, id: IndustryId) {
  return s.economy.industries.find((i) => i.id === id)!;
}

export function storeState(
  s: GameState,
  id: IndustryId,
  commodity: Commodity,
): StoreState | null {
  return (
    industryState(
      s,
      s.region ? (industry(id, s)?.regionalStores?.[commodity] ?? id) : id,
    )?.stores.find((x) => x.commodity === commodity) ?? null
  );
}

export function stock(s: GameState, id: IndustryId, commodity: Commodity) {
  return storeState(s, id, commodity)?.amount ?? 0;
}

function openTransports(s: GameState) {
  return s.economy.transports.filter(
    (t) => t.amount - t.delivered > EPSILON || t.amount - t.loaded > EPSILON,
  );
}

export function reservedAt(s: GameState, id: IndustryId, c: Commodity) {
  return openTransports(s)
    .filter((t) => t.from === id && t.commodity === c)
    .reduce((sum, t) => sum + Math.max(0, t.amount - t.loaded), 0);
}

function districtInbound(s: GameState, id: string, c: Commodity) {
  const target = s.region ? (industry(id, s)?.regionalStores?.[c] ?? id) : id;
  let amount = 0;
  for (const w of s.region?.loads ?? [])
    if (!w.unloaded && w.target === target && w.commodity === c)
      amount += w.amount;
  for (const t of s.region?.district?.trains ?? [])
    for (const w of t.wagons)
      if (
        w.destination === id &&
        w.commodity === c &&
        !w.transport &&
        w.delivered === undefined
      )
        amount += w.amount;
  return amount;
}
export function inboundTo(s: GameState, id: IndustryId, c: Commodity) {
  return (
    districtInbound(s, id, c) +
    openTransports(s)
      .filter((t) => t.to === id && t.commodity === c)
      .reduce((sum, t) => sum + Math.max(0, t.amount - t.delivered), 0)
  );
}

export function available(s: GameState, id: IndustryId, c: Commodity) {
  const config = storeConfig(id, c, s);
  if (config?.role !== 'output') return 0;
  return Math.max(0, stock(s, id, c) - reservedAt(s, id, c));
}

export function freeCapacity(s: GameState, id: IndustryId, c: Commodity) {
  const config = storeConfig(id, c, s);
  if (config?.role !== 'input') return 0;
  return Math.max(0, config.capacity - stock(s, id, c) - inboundTo(s, id, c));
}

export function takesEverything(s: GameState, id: IndustryId) {
  return !!industry(id, s).openDemand && s.linked?.partner !== id;
}

export function acceptance(s: GameState, id: IndustryId, c: Commodity) {
  if (storeConfig(id, c, s)?.role !== 'input') return 0;
  return takesEverything(s, id) || storeConfig(id, c, s)?.tradeOutlet
    ? Infinity
    : freeCapacity(s, id, c);
}

export function receive(s: GameState, id: IndustryId, c: Commodity, t: number) {
  const store = storeState(s, id, c)!;
  transfer(store, t);
  const trade = storeConfig(id, c, s)?.tradeOutlet;
  if (!trade && !takesEverything(s, id)) return;
  const sold = Math.max(0, store.amount - storeConfig(id, c, s)!.capacity);
  transfer(store, -sold);
  if (trade && sold > 0) store.sold = (store.sold ?? 0) + sold;
  else store.consumed += sold;
}

export function dispatchSite(
  s: GameState,
  config: IndustryConfig,
  commodity?: Commodity,
) {
  if (!s.region || !config.external) return true;
  const link = operation(s)?.freightLink;
  if (link && commodity) return link.receivers[commodity] === config.id;
  if (config.regionalOnly) return false;
  return operation(s)?.partners?.includes(config.id) ?? true;
}
export function routeAllowed(
  from: IndustryId,
  to: IndustryId,
  s: GameState,
  commodity?: Commodity,
) {
  const link = operation(s)?.freightLink;
  if (link && commodity) {
    if (industry(from, s).external)
      return !industry(to, s).external && link.sources[commodity] === from;
    if (industry(to, s).external)
      return dispatchSite(s, industry(to, s), commodity);
  }
  return (
    from !== to &&
    dispatchSite(s, industry(from, s)) &&
    dispatchSite(s, industry(to, s)) &&
    !(industry(from, s).external && industry(to, s).external)
  );
}

export function nextEconomyId(s: GameState, prefix: string) {
  return `${prefix}${s.economy.nextId++}`;
}

export function transfer(store: StoreState, delta: number) {
  store.amount += delta;
  if (Math.abs(store.amount) < EPSILON) store.amount = 0;
}
