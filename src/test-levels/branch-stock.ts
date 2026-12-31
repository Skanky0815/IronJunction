import { branchStock, type BranchId } from '../levels/network/branch-yards';
import { branchIndustry } from '../levels/network/branch-economy';
import { initialEconomy } from '../simulation/economy-state';
import { placeWagon } from '../simulation/neighbour-start-stock';
import type { GameState } from '../shared/types';
import { tickProduction } from '../simulation/economy-production';

export function addBranches(s: GameState) {
  const ids = Object.keys(branchStock) as BranchId[];
  const configs = ids.map(branchIndustry);
  s.linked!.freightRun!.branches = configs;
  const economy = initialEconomy(s.time, configs);
  tickProduction({ ...s, economy }, 0);
  s.economy.industries.push(...economy.industries);
  for (const id of ids) {
    const name = configs.find((site) => site.id === id)!.name;
    for (const entry of branchStock[id])
      placeWagon(s, { id, name, portalIds: [] }, entry, 'lindenau');
  }
}
