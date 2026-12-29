import type { Commodity } from '../shared/types';
import { NEED_IDS, NEEDS } from '../shared/needs';
import { TOWNS, type TownSize } from '../shared/towns';
import type { Hours, RecipeConfig } from '../simulation/industry-config';
import { flow, HOUR } from './industry-kit';

export type TownSupply = Partial<Record<Commodity, number>>;

export function townSupply(size: TownSize, goods: TownSupply): TownSupply {
  for (const need of NEED_IDS) {
    const total = NEEDS[need].goods.reduce(
      (sum, c) => sum + (goods[c] ?? 0),
      0,
    );
    if (Math.abs(total - TOWNS[size].needs[need]) > 1e-6)
      throw Error(`${need}: ${total} t statt ${TOWNS[size].needs[need]} t`);
  }
  return goods;
}

export function townRecipes(
  supply: TownSupply,
  hours: Hours,
  goods: Commodity[],
): RecipeConfig[] {
  const open = hours.reduce((sum, [from, to]) => sum + to - from, 0);
  return goods.map((commodity) => ({
    name: `Stadtbedarf ${commodity}`,
    inputs: [flow(commodity, supply[commodity]! / open)],
    outputs: [],
    duration: HOUR,
  }));
}
