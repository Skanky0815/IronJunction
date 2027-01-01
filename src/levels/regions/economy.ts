import type { Commodity } from '../../shared/types';
import type {
  IndustryConfig,
  RecipeConfig,
  Hours,
  StoreConfig,
} from '../../simulation/industry-config';
import { HOUR, store } from '../industry-kit';
import { townRecipes, type TownSupply } from '../town-supply';
function inputStores(
  recipes: RecipeConfig[],
  existing: StoreConfig[],
  hours: Hours,
) {
  const daily = new Map<Commodity, number>();
  const seconds = hours.reduce((n, [a, b]) => n + (b - a) * HOUR, 0);
  for (const recipe of recipes)
    for (const { commodity, amount } of recipe.inputs) {
      if (existing.some((x) => x.commodity === commodity)) continue;
      daily.set(
        commodity,
        (daily.get(commodity) ?? 0) + (amount * seconds) / recipe.duration,
      );
    }
  return [...daily].map(([g, value]) => {
    const amount = Math.round(value * 1e6) / 1e6;
    return store(g, 'input', [3 * amount + 10, amount, amount, 2 * amount + 5]);
  });
}

type Profile = Pick<IndustryConfig, 'id' | 'name' | 'hours' | 'contact'> & {
  goods: TownSupply;
  production?: RecipeConfig[];
  stores?: StoreConfig[];
  loading?: Hours;
};
export function townIndustry(input: Profile): IndustryConfig {
  const {
    id,
    name,
    hours,
    contact,
    goods,
    loading = hours,
    production = [],
    stores = [],
  } = input;
  const recipes = [
    ...townRecipes(goods, hours, Object.keys(goods) as Commodity[]),
    ...production,
  ];
  return {
    id,
    name,
    external: true,
    siding: null,
    contact,
    stores: [...inputStores(recipes, stores, hours), ...stores],
    hours,
    loading,
    recipes,
  };
}
