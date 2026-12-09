import type { Commodity, IndustryId } from '../shared/economy-types';
import type { GameState } from '../shared/types';
import { storeState } from '../simulation/economy-state';
import { industry } from '../simulation/industries';

export const STOCK_STEPS = 4;

export function stockLevel(amount: number, capacity: number) {
  if (amount <= 0.01 || capacity <= 0) return 0;
  const share = Math.min(1, amount / capacity);
  return Math.min(STOCK_STEPS, Math.max(1, Math.round(share * STOCK_STEPS)));
}

export function storeLevel(s: GameState, id: IndustryId, commodity: Commodity) {
  const store = storeState(s, id, commodity),
    config = industry(id).stores.find((x) => x.commodity === commodity);
  return store && config ? stockLevel(store.amount, config.capacity) : 0;
}

export const shownShare = <T>(items: T[], step: number) =>
  items.slice(0, Math.ceil((items.length * step) / STOCK_STEPS));
