import { distantHead } from './distant-signal-projection';
import { semaphoreHead } from './semaphore-projection';
import { TRACK_BED_WIDTH } from './track-style';
import { boardDisplayYaw } from './static-board-model';
import type { Network, Signal } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { groundSignalVariant, groundSignalHead } from './ground-signal-model';
export const COMBINED_SIGNAL_GAP = 1;
export function signalDisplayDistance(n: Network, s: Signal) {
  const main =
    s.kind === 'ground' && s.trainControlledBy
      ? n.signals.find(
          (candidate) =>
            candidate.id === s.trainControlledBy &&
            candidate.kind === 'semaphore',
        )
      : undefined;
  if (
    !main ||
    main.position.edgeId !== s.position.edgeId ||
    main.position.direction !== s.position.direction
  )
    return s.position.distance;
  const length = n.edges[s.position.edgeId].geometry.length;
  return Math.max(
    0,
    Math.min(
      length,
      main.position.distance - s.position.direction * COMBINED_SIGNAL_GAP,
    ),
  );
}
export function signalPoint(n: Network, s: Signal) {
  return offsetSample(
    n.edges[s.position.edgeId].geometry,
    signalDisplayDistance(n, s),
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
  if (s.kind === 'distant') {
    const placement = distantSignalPlacement(n, s);
    const head = distantHead(placement.yaw, placement.mirrored);
    return { x: p.x + head.x, y: p.y + head.y };
  }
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
  const { ground, yaw, mirrored: reverse } = groundSignalPlacement(n, s);
  const eastbound = Math.cos(ground.angle) * s.position.direction > 0;
  const mirrored = eastbound || reverse;
  const across =
    s.position.direction *
    (-Math.sin(ground.angle) * Math.cos(yaw) * (mirrored ? -1 : 1) +
      Math.cos(ground.angle) * Math.sin(yaw));
  return {
    ground,
    arms: s.arms ?? 2,
    yaw,
    mirrored,
    wingSide: across < 0 ? (-1 as const) : (1 as const),
  };
}

export function distantSignalPlacement(n: Network, s: Signal) {
  const ground = signalPoint(n, s);
  return {
    ground,
    yaw: boardDisplayYaw(ground.angle),
    mirrored: Math.cos(ground.angle) * s.position.direction > 0,
  };
}
