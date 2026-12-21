import type { Commodity, IndustryId } from '../shared/economy-types';
import type { GameState } from '../shared/types';
import { stateLevel } from '../levels/catalog';
import type { StockSource, StockDisplay } from '../levels/stock-displays';

export const STOCK_STEPS = 4;

export function stockLevel(amount: number, capacity: number) {
  if (amount <= 0.01 || capacity <= 0) return 0;
  const share = Math.min(1, amount / capacity);
  return Math.min(STOCK_STEPS, Math.max(1, Math.round(share * STOCK_STEPS)));
}

function totals(s: GameState, { site, goods }: StockSource) {
  const config = stateLevel(s)?.sites.find((i) => i.id === site);
  const state = s.economy.industries.find((i) => i.id === site);
  let amount = 0,
    capacity = 0;
  if (config && state)
    for (const store of config.stores) {
      if (!goods.includes(store.commodity)) continue;
      capacity += store.capacity;
      amount +=
        state.stores.find((item) => item.commodity === store.commodity)
          ?.amount ?? 0;
    }
  return { amount, capacity };
}

export function sourceLevel(s: GameState, source: StockSource) {
  const { amount, capacity } = totals(s, source);
  return stockLevel(amount, capacity);
}

export function storeLevel(
  s: GameState,
  site: IndustryId,
  ...goods: Commodity[]
) {
  return sourceLevel(s, { site, goods });
}

export function displayLevels(s: GameState, display: StockDisplay) {
  return display.sources.map((source) => sourceLevel(s, source));
}

function modelDisplay(
  s: GameState,
  model: StockDisplay['model'],
  building?: string,
) {
  const matches = stateLevel(s)?.stockDisplays.filter(
    (d) =>
      d.model === model && (building === undefined || building === d.building),
  );
  return matches?.length === 1 ? matches[0] : undefined;
}
export function modelLevels(
  s: GameState,
  model: StockDisplay['model'],
  building?: string,
) {
  const display = modelDisplay(s, model, building);
  return display ? displayLevels(s, display) : [];
}
export function modelShare(
  s: GameState,
  model: StockDisplay['model'],
  building?: string,
) {
  const source = modelDisplay(s, model, building)?.sources[0];
  if (!source) return 0;
  const { amount, capacity } = totals(s, source);
  return capacity > 0 ? Math.min(1, Math.max(0, amount / capacity)) : 0;
}

export const shownShare = <T>(items: T[], step: number) =>
  items.slice(0, Math.ceil((items.length * step) / STOCK_STEPS));
