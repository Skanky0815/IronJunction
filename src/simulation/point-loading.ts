import type { CargoOrder, GameState } from '../shared/types';
import { isQuarry } from './industries';
import { loadingSection } from './loading-siding';
import { wagonClass } from './wagon-classes';

export function boardCraneOrder(s: GameState, o: CargoOrder) {
  if (
    o.operation !== 'load' ||
    o.commodity !== 'Schnittholz' ||
    loadingSection(o.site, s.network)?.boardCrane === undefined
  )
    return false;
  const wagon = s.vehicles[o.vehicleId];
  const shape = wagon && wagonClass(wagon.model)?.shape;
  return shape === 'stake' || shape === 'flat';
}

export function pointLoading(s: GameState, o: CargoOrder) {
  return (
    o.operation === 'load' &&
    ((o.commodity === 'Schotter' && isQuarry(s, o.site)) ||
      boardCraneOrder(s, o))
  );
}

export function pointStep(s: GameState, ids: string[]) {
  return s.orders.some((o) => ids.includes(o.id) && pointLoading(s, o));
}

export function logCraneOrder(o: CargoOrder) {
  return (
    o.operation === 'load' && o.from === 'kwLogs' && o.commodity === 'Rundholz'
  );
}

export function craneTime(order: CargoOrder) {
  const cycles = Math.max(1, Math.round(order.duration / 18));
  return (1 - order.remaining / order.duration) * cycles * 18;
}
