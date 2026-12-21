import type { CargoOrder, GameState } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
import { syncCargoVehicle } from '../../src/simulation/cargo';
import { storeState } from '../../src/simulation/economy-state';
import { updateTransports } from '../../src/simulation/economy-transport';
import { siteIndustry } from '../../src/simulation/industries';

function finishOrder(s: GameState, o: CargoOrder) {
  const v = s.vehicles[o.vehicleId];
  const store = storeState(s, siteIndustry(o.site, s).id, o.commodity)!;
  const t = s.economy.transports.find((x) => x.id === o.transportId);
  const target = o.operation === 'load' ? o.amount : 0;
  const delta = target - v.load;
  store.amount -= delta;
  v.load = target;
  if (t && delta > 0) t.loaded += delta;
  if (t && delta < 0) t.delivered -= delta;
  o.phase = 'ready';
  o.remaining = 0;
  syncCargoVehicle(v, o, s);
}

export function finishOrders(s: GameState, vehicleIds: string[]) {
  for (const o of s.orders)
    if (
      vehicleIds.includes(o.vehicleId) &&
      (o.phase === 'pending' || o.phase === 'working')
    )
      finishOrder(s, o);
  updateTransports(s);
}

export function cancelNeighbourSupply(s: GameState) {
  for (const t of s.economy.transports)
    if (t.from === 'lindenau' && !t.cancelled && t.assigned === 0)
      applyCommand(s, { type: 'cancelTransport', transportId: t.id });
}

export function totalLoad(s: GameState, ids: string[]) {
  return ids.reduce((sum, id) => sum + s.vehicles[id].load, 0);
}
