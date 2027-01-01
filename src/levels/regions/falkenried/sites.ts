import { INDUSTRIES } from '../../falkenried/industries';
import { westhafenSites } from '../../westhafen/industries';
import { branchIndustry } from './branch-economy';
import type { IndustryConfig } from '../../../simulation/industry-config';

function regionalSite(site: IndustryConfig): IndustryConfig {
  if (site.id === 'lindenau') return branchIndustry('lindenau');
  if (site.external)
    return { ...site, stores: [], recipes: [], openDemand: false };
  if (['f1', 'f2', 'k2', 'l1'].includes(site.id))
    return { ...site, recipes: [] };
  return site;
}

export function regionalSites() {
  return {
    falkenried: INDUSTRIES.map(regionalSite),
    westhafen: westhafenSites.map(regionalSite),
  };
}

function transitStores(): IndustryConfig['stores'] {
  const goods: import('../../../shared/types').Commodity[] = [
    'Ton',
    'Ziegel',
    'Mehl',
    'Getreidesäcke',
    'Salz',
    'Expressgut',
  ];
  return goods.map((commodity) => ({
    commodity,
    capacity: 300,
    role: 'output',
    initial: 0,
    target: 0,
    minimum: 0,
  }));
}

export function sitesForRegion() {
  const falkenried = INDUSTRIES,
    westhafen = westhafenSites.map(regionalSite);
  return {
    falkenried: falkenried.filter((x) => !x.external),
    westhafen: westhafen
      .filter((x) => !x.external)
      .map((x) =>
        x.id === 'l1' ? { ...x, stores: [...x.stores, ...transitStores()] } : x,
      ),
  };
}
