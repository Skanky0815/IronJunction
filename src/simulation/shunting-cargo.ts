import type { CargoStep } from '../shared/shunting-types';
import type { Consist, GameState } from '../shared/types';
import {
  loadingFacility,
  stationConsist,
  stationOrders,
} from './station-loading';
import { cargoWaitReason } from './cargo';

export function validCargoStep(step: CargoStep) {
  const facility = loadingFacility(step.site);
  return (
    !!facility?.requiresLocomotive &&
    facility.operations.includes(step.kind) &&
    Array.isArray(step.orderIds) &&
    step.orderIds.length > 0 &&
    step.orderIds.every((id) => typeof id === 'string' && id.length > 0) &&
    new Set(step.orderIds).size === step.orderIds.length
  );
}
export function checkShuntingCargo(
  s: GameState,
  c: Consist,
  step: CargoStep,
): 'done' | 'interrupted' | { wait: string } {
  try {
    const orders = stationOrders(s, step);
    stationConsist(s, c, orders);
    if (c.quarry?.stopped || c.stopReason === 'manual') return 'interrupted';
    if (c.quarry || c.journey || c.target !== null || c.speed > 0)
      return { wait: c.status };
    if (orders.every((o) => o.phase === 'ready')) return 'done';
    const working = orders.filter((o) => o.phase === 'working');
    if (!working.length) return 'interrupted';
    return {
      wait:
        working.map((o) => cargoWaitReason(s, o)).find(Boolean) ??
        `${step.kind === 'load' ? 'Beladen' : 'Entladen'} läuft`,
    };
  } catch (error) {
    return {
      wait:
        error instanceof Error
          ? error.message
          : 'Ladeschritt nicht ausführbar.',
    };
  }
}
export function shuntingOwnsLoading(
  s: GameState,
  c: Consist,
  orderIds: string[],
) {
  return s.shunting.some((o) => {
    const step = o.steps[o.current];
    return (
      o.status === 'running' &&
      c.vehicleIds.includes(o.locomotiveId) &&
      step?.kind === 'load' &&
      loadingFacility(step.site)?.handling === 'quarry' &&
      orderIds.every((id) => step.orderIds.includes(id))
    );
  });
}
