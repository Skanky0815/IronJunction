import type { GameState } from '../shared/types';
import { planEconomy } from './economy';
import { addDemand } from './economy-demand';
import { createTransport } from './economy-transport';
import { createWagonOrder, syncCargoVehicle } from './economy-wagons';
import { freightPlan, type Shipment } from './level-freight';
import { tickProduction } from './economy-production';
import { parkedForCargo } from './parked-cargo';

function initialShipment(s: GameState, shipment: Shipment) {
  const { site, neighbour, commodity } = shipment;
  const incoming = 'wagons' in shipment;
  const amount = incoming
    ? shipment.wagons.reduce((sum, id) => sum + s.vehicles[id].load, 0)
    : shipment.amount;
  const demand = addDemand(
    s,
    site,
    commodity,
    incoming ? 'receive' : 'dispatch',
    amount,
  );
  const t = createTransport(s, demand, neighbour, amount);
  if (!incoming) return;
  t.loaded = amount;
  for (const id of shipment.wagons) {
    const v = s.vehicles[id];
    syncCargoVehicle(v, createWagonOrder(s, v, t, v.load), s);
  }
}
export function seedEconomy(s: GameState) {
  const plan = freightPlan(s);
  if (plan.startProduction) tickProduction(s, 0);
  for (const shipment of plan.initial) initialShipment(s, shipment);
  planEconomy(s);
  if (plan.demand === 'manifest') s.economy.planAt = s.time + plan.interval;
  if (plan.parked)
    for (const order of s.orders)
      if (parkedForCargo(s, order)) order.parkedAt = Math.floor(s.time);
}
