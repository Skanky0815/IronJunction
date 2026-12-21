import type { LevelData } from '../levels/catalog';
import type { Network } from '../shared/types';
import { industryTracks } from './industries';

type Plan = Pick<LevelData, 'sites' | 'partners' | 'loading'>;

function checkIds({ sites, partners = [] }: Plan) {
  const ids = new Set<string>();
  for (const { id } of [...sites, ...partners]) {
    if (!id || ids.has(id))
      throw Error('Ungültige oder doppelte Betriebskennung: ' + id);
    ids.add(id);
  }
}

function ownedTracks({ sites, loading }: Plan) {
  const tracks = new Set<string>();
  for (const config of sites) {
    const owned = industryTracks(config);
    if (config.siding && !owned.includes(config.siding))
      throw Error('Fehlendes Hauptladegleis: ' + config.siding);
    for (const id of owned) {
      if (
        !id ||
        tracks.has(id) ||
        !Object.hasOwn(loading, id) ||
        loading[id].main
      )
        throw Error('Ungültiges oder mehrfach zugeordnetes Ladegleis: ' + id);
      tracks.add(id);
    }
  }
  return tracks;
}

export function checkIndustryPlan(plan: Plan, n: Network) {
  checkIds(plan);
  const tracks = ownedTracks(plan);
  for (const [id, section] of Object.entries(plan.loading)) {
    if (!id || !Object.hasOwn(n.edges, id) || !tracks.has(section.main ?? id))
      throw Error('Ladezone ohne Gleis oder Betrieb: ' + id);
  }
}
