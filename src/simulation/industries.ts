import { loadingLevel, loadingSection, loadingSiding } from './loading-siding';
export { loadingSiding };
import type {
  GameState,
  Network,
  Commodity,
  IndustryId,
  LoadingSite,
} from '../shared/types';
import type { Hours, IndustryConfig, IndustryRole } from './industry-config';
import { HOUR } from '../levels/industries';
import { stateLevel } from '../levels/catalog';
export type * from './industry-config';
export * from '../levels/industries';
export function industryTracks(config: IndustryConfig) {
  return config.tracks
    ? Object.keys(config.tracks)
    : config.siding
      ? [config.siding]
      : [];
}
export function activeIndustries(s: GameState) {
  return s.economy.industries.map(({ id }) => industry(id, s));
}
type Context = GameState | Network;
function level(ctx: Context) {
  const data = 'network' in ctx ? stateLevel(ctx) : loadingLevel(ctx);
  const n = network(ctx);
  const extras =
    n.isolatedLoadingLevel && !n.stations?.length && n.isolatedStores;
  if (!data || !extras) return data;
  const withStores = (site: IndustryConfig) =>
    extras[site.id]
      ? { ...site, stores: [...site.stores, ...extras[site.id]] }
      : site;
  return {
    ...data,
    sites: data.sites.map(withStores),
    partners: data.partners?.map(withStores),
  };
}
function network(ctx: Context) {
  return 'network' in ctx ? ctx.network : ctx;
}
export function industry(id: IndustryId, s: Context) {
  const site =
    'network' in s && s.linked?.regionalSites?.find((x) => x.id === id);
  if (site) return site;
  const branch =
    'network' in s &&
    s.levelId === 'falkenried' &&
    s.linked?.freightRun?.branches?.find((site) => site.id === id);
  if (branch) return branch;
  const data = level(s);
  return (data?.sites.find((i) => i.id === id) ??
    data?.partners?.find((i) => i.id === id))!;
}
export function storeConfig(id: IndustryId, commodity: Commodity, s: Context) {
  return industry(id, s).stores.find((x) => x.commodity === commodity) ?? null;
}

export function siteIndustry(site: LoadingSite, s: Context) {
  const id = loadingSiding(site, network(s));
  const sites = level(s)?.sites ?? [];
  return sites.find(
    (i) => i.siding === id || (i.tracks && Object.hasOwn(i.tracks, id)),
  )!;
}

export function industrySite(id: IndustryId, commodity: Commodity, s: Context) {
  const config = industry(id, s),
    tracks = Object.entries(config.tracks ?? {}) as [
      LoadingSite,
      { goods: Commodity[] },
    ][];
  return (
    tracks.find(([, track]) => track.goods.includes(commodity))?.[0] ??
    config.siding
  );
}

export function loadingFacility(site: string, s: Context) {
  return siteIndustry(site, s)?.loadingFacility;
}
export function isQuarry(s: GameState, site: LoadingSite) {
  return loadingFacility(site, s)?.handling === 'quarry';
}
export function siteSide(site: LoadingSite, s: Context) {
  const side = loadingSection(site, network(s))?.side;
  if (side) return side;
  const config = siteIndustry(site, s);
  return (
    config?.tracks?.[loadingSiding(site, network(s))]?.side ??
    config?.loadingSide ??
    0
  );
}

export function siteLabel(site: LoadingSite, s: Context) {
  const config = siteIndustry(site, s),
    track = config.tracks?.[loadingSiding(site, network(s))];
  return track ? `${config.name} · ${track.name}` : config.name;
}

export function siteAt(site: LoadingSite, s: Context) {
  const at =
    loadingSection(site, network(s))?.approach === 'Zur' ? 'an der' : 'am';
  return `${at} ${siteLabel(site, s)}`;
}

export function openAt(hours: Hours, time: number) {
  const hour = (((time % 86400) + 86400) % 86400) / HOUR;
  return hours.some(([from, to]) => hour >= from && hour < to);
}

export function neighbourWait(id: string, time: number, s: Context) {
  const site = industry(id, s);
  if (!site?.external || openAt(site.loading, time)) return null;
  return `Verladung in ${site.name} nur ${hoursLabel(site.loading)} Uhr.`;
}

export function industryRoles(config: IndustryConfig): IndustryRole[] {
  const roles = config.recipes.map((r): IndustryRole =>
    !r.inputs.length
      ? 'Produzent'
      : r.outputs.length
        ? 'Verarbeiter'
        : 'Verbraucher',
  );
  return [...new Set(roles)];
}

export function hoursLabel(hours: Hours) {
  const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;
  return hours.map(([from, to]) => `${pad(from)}–${pad(to)}`).join(', ');
}
