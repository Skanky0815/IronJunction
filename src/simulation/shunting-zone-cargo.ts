import type { CargoStep } from '../shared/shunting-types';
import type { Consist, GameState, LoadingSite } from '../shared/types';
import { INDUSTRIES } from './industries';
import { inZone } from './cargo';
import { loadingZone } from './loading-zones';
import { consistLength, locate, routeTo } from './track';
import {
  loadingFacility,
  stationConsist,
  stationOrders,
} from './station-loading';

type Check = 'done' | 'interrupted' | { wait: string };
const END_CLEARANCE = 1;

export function zoneCargoSite(site: string) {
  return (
    !loadingFacility(site)?.requiresLocomotive &&
    INDUSTRIES.some((i) => i.siding === site)
  );
}

function starts(s: GameState, c: Consist) {
  const front = locate(s.network, c.path, c.head);
  const back = locate(s.network, c.path, c.head - consistLength(s, c));
  return [front, { ...back, direction: -back.direction as 1 | -1 }];
}

export function zoneGoal(s: GameState, c: Consist, site: LoadingSite) {
  const zone = loadingZone(s.network, site);
  const ends: [number, 1 | -1][] = [
    [zone.high - END_CLEARANCE, 1],
    [zone.low + END_CLEARANCE, -1],
  ];
  for (const start of starts(s, c))
    for (const [distance, direction] of ends) {
      const route = routeTo(s.network, start, site, distance, true);
      if (route?.legs.at(-1)?.direction === direction)
        return { edgeId: site, distance };
    }
  return null;
}

export function zoneOrdersPlaced(s: GameState, c: Consist, step: CargoStep) {
  const orders = stationOrders(s, step);
  stationConsist(s, c, orders);
  return orders.every((o) => o.phase !== 'pending' || inZone(s, o));
}

export function zoneWagons(s: GameState, c: Consist, step: CargoStep) {
  return stationOrders(s, step)
    .map((o) => o.vehicleId)
    .filter((id) => c.vehicleIds.includes(id));
}

function parkedCheck(
  s: GameState,
  c: Consist,
  step: CargoStep,
  park: () => string | null,
): Check {
  if (!zoneWagons(s, c, step).length) return 'done';
  return { wait: park() ?? 'Wagen werden abgestellt' };
}

export function checkZoneCargo(
  s: GameState,
  c: Consist,
  step: CargoStep,
  start: () => string | null,
): Check {
  if (c.journey || c.target !== null || c.speed > 0) return { wait: c.status };
  if (c.stopReason === 'manual') return 'interrupted';
  try {
    if (!zoneWagons(s, c, step).length) return 'done';
    stationConsist(s, c, stationOrders(s, step));
    return parkedCheck(s, c, step, start);
  } catch (error) {
    return {
      wait: error instanceof Error ? error.message : 'Ladeschritt offen.',
    };
  }
}
