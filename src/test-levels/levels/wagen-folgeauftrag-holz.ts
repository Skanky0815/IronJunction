import { planEconomy } from '../../simulation/economy';
import { storeState } from '../../simulation/economy-state';
import { stateSubset } from '../kit-subset';
import { cargoReuseWorld } from './wagen-folgeauftrag';
import type { TestLevel } from '../kit';

function build() {
  const s = cargoReuseWorld();
  const store = storeState(s, 'saw', 'Schnittholz')!;
  store.amount += 6;
  store.produced += 6;
  planEconomy(s);
  return stateSubset(s, ['saw']);
}

export const level: TestLevel = {
  id: 'wagen-folgeauftrag-holz',
  title: {
    name: 'Wagen wiederverwenden',
    kind: 'Kein Schnittholz für G-Wagen',
  },
  build,
};
