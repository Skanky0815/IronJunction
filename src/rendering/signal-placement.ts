import { semaphoreHead } from './semaphore-projection';
import { TRACK_BED_WIDTH } from './track-style';
import { boardDisplayYaw } from './static-board-model';
import type { Network, Signal } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { groundSignalVariant, groundSignalHead } from './ground-signal-model';
export function signalPoint(n: Network, s: Signal) {
  return offsetSample(
    n.edges[s.position.edgeId].geometry,
    s.position.distance,
    (s.kind === 'distant' ? 4 : TRACK_BED_WIDTH / 2) * s.position.direction,
  );
}
export function groundSignalPlacement(n: Network, s: Signal) {
  const ground = signalPoint(n, s),
    variant = groundSignalVariant(s);
  return {
    ground,
    variant,
    yaw: boardDisplayYaw(ground.angle),
    mirrored:
      (s.position.direction === 1) !==
      (variant === 'low' && Math.sin(ground.angle) > 0.000001),
  };
}
export function signalHeadPoint(n: Network, s: Signal) {
  const p = signalPoint(n, s);
  if (s.kind === 'distant') return { x: p.x, y: p.y - 3 };
  if (s.kind === 'semaphore') {
    const placement = mainSignalPlacement(n, s);
    const head = semaphoreHead(placement.yaw, placement.mirrored);
    return { x: p.x + head.x, y: p.y + head.y };
  }
  const placement = groundSignalPlacement(n, s);
  const local = groundSignalHead(
    placement.variant,
    placement.yaw,
    placement.mirrored,
  );
  return { x: p.x + local.x, y: p.y + local.y };
}

export function mainSignalPlacement(n: Network, s: Signal) {
  const ground = signalPoint(n, s);
  return {
    ground,
    arms: s.arms ?? 2,
    yaw: boardDisplayYaw(ground.angle),
    mirrored: s.position.direction === 1,
  };
}
