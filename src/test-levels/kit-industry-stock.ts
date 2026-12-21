import { createWorld } from '../simulation/world';
import { storeState } from '../simulation/economy-state';
import { industry } from '../simulation/industries';
import { stateSubset } from './kit-subset';

const EDGES = {
  mine: ['mineLead', 'mine', 'mineSiding'],
  goodsShed: ['goodsShed'],
};

export function industryStock(id: 'mine' | 'goodsShed', share: number) {
  const s = createWorld();
  for (const x of industry(id, s).stores)
    storeState(s, id, x.commodity)!.amount = x.capacity * share;
  s.consists = s.consists.filter((c) =>
    c.vehicleIds.every((v) => s.vehicles[v].kind === 'locomotive'),
  );
  return stateSubset(s, EDGES[id]);
}
