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

export function storeLevel(
  s: GameState,
  id: IndustryId,
  ...commodities: Commodity[]
) {
  const configs = industry(id).stores.filter((x) =>
    commodities.includes(x.commodity),
  );
  const amount = configs.reduce(
    (sum, x) => sum + (storeState(s, id, x.commodity)?.amount ?? 0),
    0,
  );
  const capacity = configs.reduce((sum, x) => sum + x.capacity, 0);
  return stockLevel(amount, capacity);
}

export const shownShare = <T>(items: T[], step: number) =>
  items.slice(0, Math.ceil((items.length * step) / STOCK_STEPS));
