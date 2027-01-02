import type {
  IndustryConfig,
  RecipeConfig,
} from '../../simulation/industry-config';
import type { LevelData } from '../catalog';
import type { RegionDefinition, RegionalPlace } from '../regions/definition';
import { serviceLines } from './service-lines';
import { regionFor } from '../regions';
import { validateStation } from '../regions/validation';
export { regionalSites } from '../regions/falkenried/sites';

type LocalEconomy = { id: string; sites: IndustryConfig[] };
const profiles = new WeakMap<LevelData, LevelData>();
type Sites = Extract<RegionalPlace['economy'], { kind: 'sites' }>;
export function remoteId(plan: Sites, id: string) {
  return plan.remoteIds?.[id] ?? id;
}
function remote(plan: Sites, site: IndustryConfig): IndustryConfig {
  return {
    ...site,
    id: remoteId(plan, site.id),
    external: true,
    regionalOnly: true,
    siding: null,
    tracks: undefined,
    openDemand: false,
  };
}
function connectingSite(site: IndustryConfig, plan: Sites): IndustryConfig {
  const regionalStores = { ...plan.exchange };
  const stores = Object.entries(plan.exchange).map(([commodity, id]) => {
    const source = plan.sites
      .find((x) => x.id === id)
      ?.stores.find((x) => x.commodity === commodity);
    if (!source)
      throw Error('Fehlendes Übergabelager · ' + site.id + ' ' + commodity);
    regionalStores[source.commodity] = remoteId(plan, id);
    return { ...source, initial: 0 };
  });
  return {
    ...site,
    collectionTrack: undefined,
    loading: site.hours,
    regionalStores,
    recipes: [],
    stores,
  };
}

function distributeRecipes(town: IndustryConfig, local: IndustryConfig[]) {
  const targets = new Map<string, IndustryConfig>();
  for (const site of local) {
    site.hours = town.hours;
    site.recipes = [];
    for (const x of site.stores) {
      if (targets.has(x.commodity))
        throw Error('Mehrdeutige Ladestelle · ' + x.commodity);
      targets.set(x.commodity, site);
    }
  }
  const remaining: RecipeConfig[] = [];
  for (const recipe of town.recipes) {
    const sites = new Set(
      [...recipe.inputs, ...recipe.outputs].map((flow) =>
        targets.get(flow.commodity),
      ),
    );
    if (sites.size > 1) throw Error('Getrennte Lager für ' + recipe.name);
    const target = [...sites][0];
    if (target) target.recipes.push(recipe);
    else remaining.push(recipe);
  }
  return {
    ...town,
    stores: town.stores.filter((x) => !targets.has(x.commodity)),
    recipes: remaining,
  };
}

function localSites(level: LocalEconomy, r: RegionDefinition) {
  const own = r.places[level.id].economy;
  const sites: IndustryConfig[] = [];
  for (const x of level.sites) {
    if (!x.external) {
      const source =
        own.kind === 'sites' ? own.sites.find((y) => y.id === x.id) : x;
      if (!source) throw Error('Fehlender Ortsbetrieb · ' + x.id);
      sites.push({
        ...x,
        stores: source.stores,
        recipes: source.recipes,
        hours: source.hours,
      });
    } else {
      const peer = r.places[x.id]?.economy;
      if (peer?.kind === 'sites') sites.push(connectingSite(x, peer));
    }
  }
  if (
    own.kind === 'sites' &&
    own.sites.some((x) => !sites.some((y) => y.id === x.id))
  )
    throw Error('Fehlende Ladestelle in ' + level.id);
  return sites;
}
export function regionalIndustries(level: LocalEconomy, r: RegionDefinition) {
  const sites = localSites(level, r);
  const local = sites.filter((x) => !x.external);
  for (const [id, p] of Object.entries(r.places)) {
    const plan = p.economy;
    if (plan.kind === 'sites') {
      if (id !== level.id)
        sites.push(...plan.sites.map((x) => remote(plan, x)));
    } else {
      const town = plan.profile;
      if (town.id !== id) throw Error('Abweichendes Ortsprofil · ' + id);
      sites.push(id === level.id ? distributeRecipes(town, local) : town);
    }
  }
  if (new Set(sites.map((x) => x.id)).size !== sites.length)
    throw Error('Doppelte Betriebskennung in ' + level.id);
  return sites;
}
function regionalStock(level: LevelData) {
  return {
    ...level.stock,
    lines: { passenger: serviceLines.passenger, ...level.stock.lines },
    trains: level.stock.trains.map(({ fixedPosition, ...train }) => ({
      ...train,
      position: fixedPosition ?? train.position,
    })),
  };
}
function validateLink(level: LevelData, sites: IndustryConfig[]) {
  const link = level.regional?.freightLink;
  if (!link) return;
  if (!level.links.connections.some((c) => c.neighbour === link.via))
    throw Error('Fehlender Frachtanschluss · ' + link.via);
  for (const role of ['input', 'output'] as const) {
    const routes = role === 'input' ? link.receivers : link.sources;
    for (const [commodity, id] of Object.entries(routes)) {
      const peer = sites.find((i) => i.external && i.id === id);
      if (
        !peer?.stores.some((x) => x.commodity === commodity && x.role === role)
      )
        throw Error('Fehlendes Frachtlager · ' + id + ' ' + commodity);
    }
  }
}
function regionalFreight(level: LevelData): LevelData['freight'] {
  const plan = level.freight;
  const { initialFreight, freightLink } = level.regional!;
  if (plan.demand === 'stock')
    return { ...plan, initial: initialFreight ?? plan.initial };
  const initial = plan.initial
    .filter((x) => 'wagons' in x)
    .map((x) => ({
      ...x,
      neighbour: freightLink?.sources[x.commodity] ?? x.neighbour,
    }));
  return {
    ...plan,
    initial: initialFreight ?? initial,
    demand: 'stock',
    interval: 60,
    collectionHint: undefined,
    shortage: undefined,
  };
}
export function districtLevel(level: LevelData): LevelData {
  let entry = profiles.get(level);
  if (!entry) {
    const r = regionFor(level.id);
    if (!level.regional)
      throw Error('Kein örtlicher Betriebsplan für ' + level.id);
    validateStation(r, level, level.regional);
    const sites = regionalIndustries(level, r);
    validateLink(level, sites);
    entry = {
      ...level,
      sites,
      duties: level.duties.filter((d) => d.kind !== 'manual'),
      stock: regionalStock(level),
      freight: regionalFreight(level),
      partners: level.partners?.filter(
        (p) => !sites.some((x) => x.id === p.id),
      ),
    };
    profiles.set(level, entry);
  }
  return entry;
}
