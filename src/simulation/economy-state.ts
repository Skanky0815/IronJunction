import type {
  Commodity,
  Economy,
  GameState,
  IndustryId,
  StoreState,
} from '../shared/types';
import { INDUSTRIES, industry, storeConfig } from './industries';

export const EPSILON = 1e-6;

export function initialEconomy(time: number): Economy {
  return {
    industries: INDUSTRIES.map((config) => ({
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
    industryState(s, id).stores.find((x) => x.commodity === commodity) ?? null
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

function orderedCoal(s: GameState, id: IndustryId, c: Commodity) {
  if (id !== 'bw' || c !== 'Kohle') return 0;
  return s.ledger.coalDeliveries.reduce((sum, d) => sum + d.amount, 0);
}

export function inboundTo(s: GameState, id: IndustryId, c: Commodity) {
  return (
    orderedCoal(s, id, c) +
    openTransports(s)
      .filter((t) => t.to === id && t.commodity === c)
      .reduce((sum, t) => sum + Math.max(0, t.amount - t.delivered), 0)
  );
}

export function available(s: GameState, id: IndustryId, c: Commodity) {
  const config = storeConfig(id, c);
  if (config?.role !== 'output') return 0;
  return Math.max(0, stock(s, id, c) - reservedAt(s, id, c));
}

export function freeCapacity(s: GameState, id: IndustryId, c: Commodity) {
  const config = storeConfig(id, c);
  if (config?.role !== 'input') return 0;
  return Math.max(0, config.capacity - stock(s, id, c) - inboundTo(s, id, c));
}

export function routeAllowed(from: IndustryId, to: IndustryId) {
  return from !== to && !(industry(from).external && industry(to).external);
}

export function nextEconomyId(s: GameState, prefix: string) {
  return `${prefix}${s.economy.nextId++}`;
}

export function transfer(store: StoreState, delta: number) {
  store.amount += delta;
  if (Math.abs(store.amount) < EPSILON) store.amount = 0;
}
