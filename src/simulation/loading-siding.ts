import { networkLevel, levelData } from '../levels/catalog';
import type { LoadingSite, Network } from '../shared/types';

export function loadingLevel(n: Network) {
  if (!n.stations?.length && n.isolatedLoadingLevel)
    return levelData(n.isolatedLoadingLevel);
  return networkLevel(n);
}
export function loadingSection(site: string, n: Network) {
  const plan = loadingLevel(n)?.loading;
  return plan && Object.hasOwn(plan, site) ? plan[site] : undefined;
}
export function loadingSiding(edgeId: string, n: Network) {
  return loadingSection(edgeId, n)?.main ?? edgeId;
}
export function loadingSections(site: LoadingSite, n: Network): LoadingSite[] {
  const sections = loadingLevel(n)?.loading;
  if (!sections || !Object.hasOwn(sections, site)) return [];
  return [
    site,
    ...Object.keys(sections).filter((id) => sections[id]?.main === site),
  ];
}
export function sectionName(name: string, section: string, n: Network) {
  return loadingSection(section, n)?.name?.replace('{name}', name) ?? name;
}
