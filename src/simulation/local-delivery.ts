import type { GameState } from '../shared/types';
import { industrySite } from './industries';
import { localDelivery, freightPlan } from './level-freight';
import { orderDuration, syncCargoVehicle } from './economy-wagons';
export function dispatchLocalLoads(s: GameState) {
  if (!freightPlan(s).local.length) return;
  for (const o of s.orders) {
    if (
      !localDelivery(s, o.to) ||
      o.phase !== 'ready' ||
      o.operation !== 'load'
    )
      continue;
    if (loadingStep(s, o.id)) continue;
    const v = s.vehicles[o.vehicleId];
    const site = industrySite(o.to, o.commodity, s);
    if (!site) throw Error('Keine Ladestelle für das Ziel.');
    o.site = site;
    o.operation = 'unload';
    o.phase = 'pending';
    o.duration = orderDuration(v.model, o, s);
    o.remaining = o.duration;
    delete o.parkedAt;
    delete o.settled;
    syncCargoVehicle(v, o, s);
  }
}

function loadingStep(s: GameState, id: string) {
  return s.shunting.some((plan) => {
    const step = plan.steps[plan.current];
    return (
      ['ready', 'running', 'paused'].includes(plan.status) &&
      step?.kind === 'load' &&
      step.orderIds.includes(id)
    );
  });
}
