import { quarryBuilding, type QuarryPlant } from './quarry-placement';
import type { GameState } from '../shared/types';
import type { QuarryLoadingFrame } from './quarry-overhead-state';
import {
  quarryOrder,
  QUARRY_CLOSE_TIME,
  QUARRY_OPEN_TIME,
} from '../simulation/quarry-site';
import { cargoWaitReason, quarryPouring } from '../simulation/cargo';
import { modelShare } from './stock-levels';

export function quarryWorldFrame(
  s: GameState,
  site: QuarryPlant | undefined = quarryBuilding(s.network),
): QuarryLoadingFrame & { vehicleId?: string } {
  const c =
    site && s.consists.find((c) => quarryOrder(s, c)?.site === site.edgeId);
  const q = c?.quarry,
    o = c && quarryOrder(s, c);
  return {
    gate: gatePosition(q),
    flow:
      o?.phase === 'working' && quarryPouring(s, o) && !cargoWaitReason(s, o)
        ? 1
        : 0,
    vehicleId: o?.vehicleId,
    stock: site ? modelShare(s, 'gravel', site.building) : 0,
    delivered: o
      ? s.vehicles[o.vehicleId].load / s.vehicles[o.vehicleId].capacity
      : 0,
    time: s.time,
    phase: q?.phase ?? 'rest',
  };
}

function gatePosition(q: GameState['consists'][number]['quarry']) {
  return !q || q.phase === 'position'
    ? 0
    : q.phase === 'open'
      ? Math.min(1, q.elapsed / QUARRY_OPEN_TIME)
      : q.phase === 'close'
        ? q.closeGate * Math.max(0, 1 - q.elapsed / QUARRY_CLOSE_TIME)
        : 1;
}
