import type { GameState, IndustryId } from '../shared/types';
import { coalCraneSites } from './coal-sites';
import { activeIndustries, type IndustryConfig } from './industries';
import { routeAllowed, storeState } from './economy-state';

export function coalBunkers(s: GameState) {
  const stores = new Set(coalCraneSites(s.network).map((c) => c.store));
  return activeIndustries(s).filter(
    (i) =>
      stores.has(i.id) &&
      !i.external &&
      i.stores.some((x) => x.commodity === 'Kohle' && x.role === 'input') &&
      storeState(s, i.id, 'Kohle'),
  );
}
export function isCoalBunker(s: GameState, id: IndustryId) {
  return coalBunkers(s).some((i) => i.id === id);
}
function sellsCoal(i: IndustryConfig) {
  return i.stores.some((x) => x.commodity === 'Kohle' && x.role === 'output');
}
export function coalSources(s: GameState, target?: IndustryId) {
  const bunkers = coalBunkers(s).filter(
    (i) => target === undefined || i.id === target,
  );
  return activeIndustries(s).filter(
    (i) => sellsCoal(i) && bunkers.some((b) => routeAllowed(i.id, b.id, s)),
  );
}
export function purchaseBunkers(s: GameState, source: string) {
  const supplier = activeIndustries(s).find(
    (i) => i.external && i.id === source && sellsCoal(i),
  );
  return supplier
    ? coalBunkers(s).filter((b) => routeAllowed(supplier.id, b.id, s))
    : [];
}
export function purchaseTarget(
  s: GameState,
  source: string,
  target?: IndustryId,
) {
  const sites = purchaseBunkers(s, source);
  return target === undefined
    ? sites.length === 1
      ? sites[0]
      : undefined
    : sites.find((b) => b.id === target);
}
