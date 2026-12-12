import { loadingWorld } from '../../src/test-levels/loading-world';
import { coalCraneGoal } from '../../src/simulation/coal-crane-goal';
import { coalDeliveryZone } from '../../src/simulation/coal-sites';
import { loadAtNeighbour } from '../../src/simulation/economy-wagons';

export function coalSupplySetup() {
  const s = loadingWorld(),
    c = s.consists[0];
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = 100;
  s.vehicles['lok-01'].fuel = 1000;
  c.head = coalCraneGoal(s, 'lok-01', 'bw')!.distance;
  const v = s.vehicles['wagen-01'];
  const old = s.orders.find((o) => o.vehicleId === v.id)!;
  s.economy.transports.find((t) => t.id === old.transportId)!.assigned -=
    old.amount;
  s.orders = s.orders.filter((o) => o !== old);
  v.orderId = null;
  s.economy.transports.sort(
    (a, b) => Number(b.to === 'bw') - Number(a.to === 'bw'),
  );
  const order = loadAtNeighbour(s, v)!;
  s.consists[1].vehicleIds = s.consists[1].vehicleIds.filter(
    (id) => id !== v.id,
  );
  const zone = coalDeliveryZone(s.network);
  const wagon = {
    ...s.consists[1],
    id: `c${s.nextId++}`,
    vehicleIds: [v.id],
    path: [{ edgeId: 'coal', direction: 1 as const }],
    head: (zone.low + zone.high + v.length) / 2,
  };
  s.consists.push(wagon);
  return { s, c, v, wagon, order };
}
