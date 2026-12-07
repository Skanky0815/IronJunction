import type { CargoStep } from '../shared/shunting-types';
import type { Consist, GameState, LoadingSite } from '../shared/types';
import { INDUSTRIES } from './industries';
import { cargoWaitReason, inZone } from './cargo';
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

function pendingCheck(
  s: GameState,
  step: CargoStep,
  start: () => string | null,
): Check {
  const orders = stationOrders(s, step);
  if (orders.every((o) => o.phase === 'ready')) return 'done';
  const working = orders.filter((o) => o.phase === 'working');
  if (working.length)
    return {
      wait:
        working.map((o) => cargoWaitReason(s, o)).find(Boolean) ??
        `${step.kind === 'load' ? 'Beladen' : 'Entladen'} läuft`,
    };
  return { wait: start() ?? 'Ladearbeiten beginnen' };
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
    stationConsist(s, c, stationOrders(s, step));
    return pendingCheck(s, step, start);
  } catch (error) {
    return {
      wait: error instanceof Error ? error.message : 'Ladeschritt offen.',
    };
  }
}
