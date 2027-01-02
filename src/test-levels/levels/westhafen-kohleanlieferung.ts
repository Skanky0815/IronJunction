import { startCargo, tickCargo } from '../../simulation/cargo';
import { coalCraneGoal } from '../../simulation/coal-crane-goal';
import { updateTransports } from '../../simulation/economy-transport';
import { loadingZone } from '../../simulation/loading-zones';
import { dispatchLocalLoads } from '../../simulation/local-delivery';
import { assignWagonSource } from '../../simulation/wagon-source';
import type { TestLevel } from '../kit';
import { level as coaling } from './westhafen-bekohlung';

function build() {
  const s = coaling.build();
  const engine = s.consists.find((c) => c.vehicleIds.includes('hafen-t16'))!;
  engine.head = coalCraneGoal(s, 'hafen-t16', 'bw')!.distance;
  const wagons = s.consists.find((c) => c.id === 'offene')!;
  const vehicleId = wagons.vehicleIds[1];
  assignWagonSource(s, { vehicleId, from: 'k2', to: 'bw', commodity: 'Kohle' });
  wagons.path = [{ edgeId: 'k2', direction: 1 }];
  wagons.head = loadingZone(s.network, 'k2').high - 1;
  startCargo(s, wagons);
  tickCargo(s, s.orders.find((o) => o.vehicleId === vehicleId)!.duration);
  dispatchLocalLoads(s);
  updateTransports(s);
  wagons.path = [{ edgeId: 'coal', direction: 1 }];
  wagons.head = s.network.edges.coal.geometry.length - 19;
  wagons.status = 'Bereit';
  return s;
}

export const level: TestLevel = {
  id: 'westhafen-kohleanlieferung',
  title: { name: 'Westhafen', kind: 'Kohlewagen und T 16.1 am Bansen' },
  build,
};
