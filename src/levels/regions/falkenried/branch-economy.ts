import type { Commodity } from '../../../shared/types';
import type {
  IndustryConfig,
  Hours,
  RecipeConfig,
  StoreConfig,
} from '../../../simulation/industry-config';
import { HOUR, store, flow, LINDENAU } from '../../industry-kit';
import { townIndustry } from '../economy';
import type { TownSupply } from '../../town-supply';
import { regionalDemand } from './town-demand';
import { PLACES } from './places';
import type { BranchId } from './branch-yards';
import { KLEINWALDE_INDUSTRIES } from '../../kleinwalde/industries';
import { millBatch, kilnBatch } from '../../network/processing';

const hours: Hours = [[6, 18]];
type Place = BranchId | 'lindenau';

function source(
  name: string,
  commodity: Commodity,
  rate: number,
): RecipeConfig {
  return { name, inputs: [], outputs: [flow(commodity, rate)], duration: HOUR };
}

function batch(
  name: string,
  recipe: { inputs: TownSupply; outputs: TownSupply },
  batchesPerHour: number,
): RecipeConfig {
  const flows = (goods: TownSupply) =>
    Object.entries(goods).map(([id, amount]) =>
      flow(id as Commodity, amount * batchesPerHour),
    );
  return {
    name,
    inputs: flows(recipe.inputs),
    outputs: flows(recipe.outputs),
    duration: HOUR,
  };
}

function work(id: Place): RecipeConfig[] {
  switch (id) {
    case 'grossstadt':
      return [
        source('Örtliche Stückgutsendungen', 'Stückgut', 6),
        source('Bahnpost', 'Post', 1),
        source('Expressversand', 'Expressgut', 1),
      ];
    case 'oststadt':
      return [
        batch('Ziegelei', kilnBatch, 1 / 4),
        batch('Mühle', millBatch, 2 / 9),
      ];
    case 'rosenburg':
      return [source('Örtliche Stückgutsendungen', 'Stückgut', 2)];
    case 'eichenfeld':
      return [];
    case 'lindenau':
      return LINDENAU.recipes.filter(
        (r) => r.name === 'Holzeinschlag' || r.name === 'Bahnbau',
      );
    case 'kleinwalde':
      return KLEINWALDE_INDUSTRIES.filter((site) => !site.external).flatMap(
        (site) => site.recipes.filter((r) => r.outputs.length),
      );
  }
}

function stock(id: Place): StoreConfig[] {
  if (id === 'grossstadt')
    return [
      store('Stückgut', 'output', [160, 80, 0, 0]),
      store('Post', 'output', [40, 12, 0, 0]),
      store('Expressgut', 'output', [30, 10, 0, 0]),
    ];
  if (id === 'oststadt')
    return [
      store('Ziegel', 'output', [100, 40, 0, 0]),
      store('Dachpfannen', 'output', [60, 0, 0, 0]),
      store('Mehl', 'output', [60, 20, 0, 0]),
    ];
  if (id === 'lindenau')
    return LINDENAU.stores.filter(
      (x) => x.commodity === 'Schotter' || x.commodity === 'Rundholz',
    );
  if (id === 'rosenburg') return [store('Stückgut', 'output', [40, 18, 0, 0])];
  if (id === 'eichenfeld') return [store('Kohle', 'output', [80, 60, 0, 0])];
  return KLEINWALDE_INDUSTRIES.filter((site) => !site.external).flatMap(
    (site) =>
      site.stores.filter((x) => x.role === 'output' && x.commodity !== 'Bier'),
  );
}

export function branchIndustry(id: Place): IndustryConfig {
  const site = townIndustry({
    id,
    name: PLACES[id].name,
    goods: regionalDemand[id].goods,
    production: work(id),
    stores: stock(id),
    contact: PLACES[id].dispatcher,
    hours,
    loading: id === 'lindenau' ? LINDENAU.loading : hours,
  });
  if (id === 'grossstadt')
    site.stores = site.stores.map((x) =>
      x.commodity === 'Seefisch' ? { ...x, tradeOutlet: true } : x,
    );
  return site;
}
