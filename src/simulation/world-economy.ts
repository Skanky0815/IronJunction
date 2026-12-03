import type { GameState, TransportOrder } from '../shared/types';
import { planEconomy } from './economy';
import { initialEconomy, nextEconomyId } from './economy-state';
import { createWagonOrder, syncCargoVehicle } from './economy-wagons';

const INITIAL_PARCELS = ['wagen-04', 'wagen-05', 'wagen-06'];

function parcelDemand(s: GameState, amount: number) {
  const id = nextEconomyId(s, 'B');
  s.economy.demands.push({
    id,
    industryId: 'saw',
    commodity: 'Stückgut',
    kind: 'receive',
    amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  return id;
}

function parcelTransport(s: GameState): TransportOrder {
  const amount = INITIAL_PARCELS.reduce(
    (sum, id) => sum + s.vehicles[id].load,
    0,
  );
  const demandId = parcelDemand(s, amount);
  return {
    id: nextEconomyId(s, 'T'),
    demandId,
    from: 'lindenau',
    to: 'saw',
    commodity: 'Stückgut',
    amount,
    assigned: 0,
    loaded: amount,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'inTransit',
    closedAt: null,
  };
}

export function seedEconomy(s: GameState) {
  s.economy = initialEconomy(s.time);
  const t = parcelTransport(s);
  s.economy.transports.push(t);
  for (const id of INITIAL_PARCELS) {
    const v = s.vehicles[id];
    syncCargoVehicle(v, createWagonOrder(s, v, t, v.load));
  }
  planEconomy(s);
}
