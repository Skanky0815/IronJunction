import { createWorld } from '../../simulation/world';
import { tickCargo } from '../../simulation/cargo';
import { updateTransports } from '../../simulation/economy-transport';
import { stateSubset } from '../kit-subset';
import type { TestLevel } from '../kit';

export function cargoReuseWorld() {
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = s.network.edges.saw.geometry.length - 15;
  const order = s.orders.find((o) => o.vehicleId === 'wagen-04')!;
  order.phase = 'working';
  tickCargo(s, order.duration - 2);
  updateTransports(s);
  s.economy.planAt = s.time + 60;
  return s;
}

export const level: TestLevel = {
  id: 'wagen-folgeauftrag',
  title: { name: 'Wagen wiederverwenden', kind: 'Entladung am Sägewerk' },
  build: () => stateSubset(cargoReuseWorld(), ['saw']),
};
