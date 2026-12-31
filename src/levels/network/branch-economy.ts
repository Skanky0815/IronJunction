import type { Commodity } from '../../shared/types';
import type { IndustryConfig, Hours } from '../../simulation/industry-config';
import { HOUR, store, flow } from '../industry-kit';
import { townRecipes } from '../town-supply';
import { regionalDemand } from './town-demand';
import { NEIGHBOURS } from './rail-network';
import type { BranchId } from './branch-yards';
import { levelData } from '../catalog';

const hours: Hours = [[6, 18]];
const rates: Record<BranchId, Partial<Record<Commodity, number>>> = {
  grossstadt: { Stückgut: 6, Post: 1, Expressgut: 1 },
  oststadt: { Ziegel: 3, Mehl: 2 },
  rosenburg: { Stückgut: 2 },
  eichenfeld: { Kohle: 2.5 },
  kleinwalde: { Rundholz: 2, Kartoffeln: 1, Getreidesäcke: 1 },
};

function suppliers(
  id: BranchId,
): Pick<IndustryConfig, 'name' | 'stores' | 'contact'>[] {
  if (id === 'grossstadt')
    return [
      {
        name: 'Güterabfertigung',
        stores: [store('Stückgut', 'output', [160, 80, 0, 0])],
      },
      {
        name: 'Bahnpost',
        stores: [
          store('Post', 'output', [40, 12, 0, 0]),
          store('Expressgut', 'output', [30, 10, 0, 0]),
        ],
      },
    ];
  if (id === 'oststadt')
    return [
      {
        name: 'Ziegelei',
        stores: [store('Ziegel', 'output', [100, 40, 0, 0])],
      },
      { name: 'Mühle', stores: [store('Mehl', 'output', [60, 20, 0, 0])] },
    ];
  return levelData(id).sites.filter((site) => !site.external);
}

export function branchIndustry(id: BranchId): IndustryConfig {
  const goods = regionalDemand[id].goods;
  const needs = Object.keys(goods) as Commodity[];
  const sites = suppliers(id);
  const sources = sites.flatMap((site) =>
    site.stores
      .filter((x) => x.role === 'output' && rates[id][x.commodity])
      .map((x) => ({ name: site.name, store: x })),
  );
  const outputs = sources.map((source) => source.store);
  const production = sources.map(({ name, store: { commodity } }) => ({
    name: name + ' · ' + commodity,
    inputs: [],
    outputs: [flow(commodity, rates[id][commodity]!)],
    duration: HOUR,
  }));
  return {
    id,
    name: NEIGHBOURS[id].name,
    external: true,
    siding: null,
    contact: sites[0].contact,
    stores: [...inputStores(id, needs), ...outputs],
    hours,
    loading: hours,
    recipes: [...townRecipes(goods, hours, needs), ...production],
  };
}

function inputStores(id: BranchId, needs: Commodity[]) {
  const goods = regionalDemand[id].goods;
  return needs
    .filter((g) => !rates[id][g])
    .map((g) => {
      const daily = goods[g]!;
      return store(g, 'input', [3 * daily + 10, daily, daily, 2 * daily + 5]);
    });
}
