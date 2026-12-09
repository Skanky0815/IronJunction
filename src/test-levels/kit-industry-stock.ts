import type { Commodity, IndustryId } from '../shared/economy-types';
import { createWorld } from '../simulation/world';
import { storeState } from '../simulation/economy-state';
import { industry } from '../simulation/industries';
import { stateSubset } from './kit-subset';

const SITES: Partial<Record<IndustryId, [Commodity, string[]]>> = {
  mine: ['Schotter', ['mineLead', 'mine', 'mineSiding']],
  goodsShed: ['Stückgut', ['goodsShed']],
};

export function industryStock(id: 'mine' | 'goodsShed', share: number) {
  const s = createWorld(),
    [commodity, edges] = SITES[id]!;
  const capacity = industry(id).stores.find(
    (x) => x.commodity === commodity,
  )!.capacity;
  storeState(s, id, commodity)!.amount = capacity * share;
  s.consists = s.consists.filter((c) =>
    c.vehicleIds.every((v) => s.vehicles[v].kind === 'locomotive'),
  );
  return stateSubset(s, edges);
}
