import type { GameState, TransportOrder, Vehicle } from '../shared/types';
import {
  createWagonOrder,
  syncCargoVehicle,
} from '../simulation/economy-wagons';
import {
  nextEconomyId,
  storeState,
  freeCapacity,
} from '../simulation/economy-state';
import { chargeCoalPurchase } from '../simulation/settlement';

export function seedOmkPreviewCargo(
  s: GameState,
  v: Vehicle,
  commodity: 'Kohle' | 'Schotter',
) {
  const to = commodity === 'Kohle' ? 'bw' : 'lindenau';
  const amount = Math.min(v.capacity, freeCapacity(s, to, commodity));
  if (amount <= 0) return;
  const t = previewTransport(s, commodity, amount);
  const o = createWagonOrder(s, v, t, amount);
  storeState(s, t.from, commodity)!.produced += amount;
  t.loaded = amount;
  v.load = amount;
  if (o.operation === 'load') {
    o.remaining = 0;
    o.phase = 'ready';
  }
  syncCargoVehicle(v, o, s);
  if (commodity === 'Kohle') chargeCoalPurchase(s, o);
}
function previewTransport(
  s: GameState,
  commodity: 'Kohle' | 'Schotter',
  amount: number,
): TransportOrder {
  const from = commodity === 'Kohle' ? 'lindenau' : 'mine';
  const to = commodity === 'Kohle' ? 'bw' : 'lindenau';
  const demandId = nextEconomyId(s, 'B');
  addDemand(s, demandId, to, commodity, amount);
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    from,
    to,
    commodity,
    amount,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'inTransit',
    closedAt: null,
  };
  s.economy.transports.push(t);
  return t;
}

function addDemand(
  s: GameState,
  id: string,
  to: 'bw' | 'lindenau',
  commodity: 'Kohle' | 'Schotter',
  amount: number,
) {
  s.economy.demands.push({
    id,
    industryId: to,
    commodity,
    kind: 'receive',
    amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
}
