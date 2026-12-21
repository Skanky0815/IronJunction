import { connectedCoalCrane, type CoalCraneSite } from './coal-sites';
import type { Consist, GameState } from '../shared/types';
import { supplyCapacity } from './locomotive-classes';
import { stock, storeState, transfer } from './economy-state';

export const HUNT_KG = 250;
export const HUNT_SECONDS = 30;
export const COAL_POUR = { start: 20, end: 21.5 };
type Delivery = NonNullable<NonNullable<Consist['service']>['coal']>;

export function availableCoal(
  s: GameState,
  site: CoalCraneSite,
  except?: string,
) {
  let amount = stock(s, site.store, 'Kohle') * 1000;
  for (const c of s.consists) {
    const coal = c.service?.coal;
    if (!coal || c.id === except) continue;
    if (connectedCoalCrane(s, c.vehicleIds[0])?.store === site.store)
      amount -= coal.amount - coal.delivered;
  }
  return Math.max(0, amount);
}

export function planCoalService(s: GameState, c: Consist): Delivery {
  const v = s.vehicles[c.vehicleIds[0]];
  const amount = Math.min(
    supplyCapacity(v).fuel - v.fuel,
    availableCoal(s, connectedCoalCrane(s, v.id)!),
  );
  return {
    amount,
    duration: Math.ceil(amount / HUNT_KG) * HUNT_SECONDS,
    delivered: 0,
  };
}

export function coalDeliveredAt(coal: Delivery, elapsed: number) {
  const cycle = Math.floor(Math.max(0, elapsed) / HUNT_SECONDS);
  const before = Math.min(coal.amount, cycle * HUNT_KG);
  const t = elapsed - cycle * HUNT_SECONDS;
  const pouring = Math.max(
    0,
    Math.min(1, (t - COAL_POUR.start) / (COAL_POUR.end - COAL_POUR.start)),
  );
  return before + Math.min(HUNT_KG, coal.amount - before) * pouring;
}

export function refillCoalService(s: GameState, c: Consist, dt: number) {
  const service = c.service!,
    coal = service.coal!;
  const v = s.vehicles[c.vehicleIds[0]],
    store = storeState(s, connectedCoalCrane(s, v.id)!.store, 'Kohle')!;
  const elapsed = coal.duration - Math.max(0, service.remaining - dt);
  const desired = coalDeliveredAt(coal, elapsed) - coal.delivered;
  const amount = Math.max(
    0,
    Math.min(desired, store.amount * 1000, supplyCapacity(v).fuel - v.fuel),
  );
  v.fuel += amount;
  coal.delivered += amount;
  transfer(store, -amount / 1000);
  store.consumed += amount / 1000;
}
