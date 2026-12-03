import { TRACK_BED_WIDTH } from './track-style';
import { boardDisplayYaw } from './static-board-model';
import type { Network, Signal } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { groundSignalVariant, groundSignalHead } from './ground-signal-model';
export function signalPoint(n: Network, s: Signal) {
  return offsetSample(
    n.edges[s.position.edgeId].geometry,
    s.position.distance,
    (s.kind === 'ground' ? TRACK_BED_WIDTH / 2 : 4) * s.position.direction,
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
  if (s.kind !== 'ground') return { x: p.x, y: p.y - 3 };
  const placement = groundSignalPlacement(n, s);
  const local = groundSignalHead(
    placement.variant,
    placement.yaw,
    placement.mirrored,
  );
  return { x: p.x + local.x, y: p.y + local.y };
}
