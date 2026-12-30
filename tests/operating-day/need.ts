import type { GameState, IndustryId } from '../../src/shared/types';
import { storeState } from '../../src/simulation/economy-state';
import { activeIndustries } from '../../src/simulation/industries';

function onTheWay(s: GameState, to: string, commodity: string) {
  return s.orders
    .filter((o) => o.to === to && o.commodity === commodity)
    .filter((o) => o.phase !== 'collected' && here(s, o.vehicleId))
    .reduce((sum, o) => sum + o.amount, 0);
}

function here(s: GameState, vehicleId: string) {
  return s.consists.some(
    (c) => !c.offstage && c.vehicleIds.includes(vehicleId),
  );
}

export function shortage(s: GameState, to: IndustryId, commodity: string) {
  const site = activeIndustries(s).find((i) => i.id === to);
  const config = site?.stores.find((x) => x.commodity === commodity);
  const store = config && storeState(s, to, config.commodity);
  if (!site || site.external || !store) return 0;
  const missing = config.target - store.amount - onTheWay(s, to, commodity);
  return missing / config.target;
}
