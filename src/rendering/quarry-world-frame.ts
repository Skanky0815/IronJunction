import type { GameState } from '../shared/types';
import type { QuarryLoadingFrame } from './quarry-overhead-state';
import { QUARRY_CLOSE_TIME, QUARRY_OPEN_TIME } from '../simulation/quarry-site';
import { cargoWaitReason, quarryPouring } from '../simulation/cargo';
import { storeState } from '../simulation/economy-state';

export function quarryWorldFrame(s: GameState): QuarryLoadingFrame {
  const c = s.consists.find((c) => c.quarry),
    q = c?.quarry;
  const o = q && s.orders.find((o) => o.id === q.orderIds[q.index]);
  const gate =
    !q || q.phase === 'position'
      ? 0
      : q.phase === 'open'
        ? Math.min(1, q.elapsed / QUARRY_OPEN_TIME)
        : q.phase === 'close'
          ? q.closeGate * Math.max(0, 1 - q.elapsed / QUARRY_CLOSE_TIME)
          : 1;
  return {
    gate,
    flow:
      o?.phase === 'working' && quarryPouring(s, o) && !cargoWaitReason(s, o)
        ? 1
        : 0,
    stock: Math.max(
      0,
      Math.min(1, (storeState(s, 'mine', 'Schotter')?.amount ?? 0) / 120),
    ),
    delivered: o
      ? s.vehicles[o.vehicleId].load / s.vehicles[o.vehicleId].capacity
      : 0,
    time: s.time,
    phase: q?.phase ?? 'rest',
  };
}
