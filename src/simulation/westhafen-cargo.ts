import { industry } from './industries';
import type { GameState } from '../shared/types';
import { tickProduction } from './economy-production';
import { parkedForCargo } from './parked-cargo';
import { initialEconomy } from './economy-state';
import { planEconomy } from './economy';
import { orderDuration, syncCargoVehicle } from './economy-wagons';
import { WESTHAFEN_INDUSTRIES } from './westhafen-industries';

export function startHarbourCargo(s: GameState) {
  s.economy = initialEconomy(s.time, [...WESTHAFEN_INDUSTRIES, industry('bw')]);
  tickProduction(s, 0);
  planEconomy(s);
  for (const order of s.orders)
    if (parkedForCargo(s, order)) order.parkedAt = Math.floor(s.time);
}

export function dispatchHarbourLoads(s: GameState) {
  for (const o of s.orders) {
    if (
      (o.to !== 'g4' && o.to !== 'bw') ||
      o.phase !== 'ready' ||
      o.operation !== 'load'
    )
      continue;
    if (
      s.shunting.some((plan) => {
        const step = plan.steps[plan.current];
        return (
          ['ready', 'running', 'paused'].includes(plan.status) &&
          step?.kind === 'load' &&
          step.orderIds.includes(o.id)
        );
      })
    )
      continue;
    const v = s.vehicles[o.vehicleId];
    o.site = o.to === 'bw' ? 'coal' : 'g4';
    o.operation = 'unload';
    o.phase = 'pending';
    o.duration = orderDuration(v.model, o);
    o.remaining = o.duration;
    delete o.parkedAt;
    syncCargoVehicle(v, o);
  }
}
