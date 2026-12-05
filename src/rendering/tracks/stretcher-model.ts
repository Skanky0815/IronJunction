import type { Network, Switch } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { tongueAttachment } from './tongue-model';
import { junctionAttachment } from './turnout-junction-parts';

export const STRETCHER_HEIGHT = 0.08;
export const STRETCHER_EXTENSION = 1.4;

export type StretcherSide = 'left' | 'right';

export function stretcherModel(
  n: Network,
  sw: Switch,
  travel: number | readonly [number, number],
  side: StretcherSide = 'left',
) {
  const positions = typeof travel === 'number' ? [travel, travel] : travel;
  const a = attachment(n, sw, 0, positions[0]);
  const b = attachment(n, sw, 1, positions[1]);
  const angle = outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle;
  const sideOf = (p: { x: number; y: number }) =>
    -Math.sin(angle) * p.x + Math.cos(angle) * p.y;
  const points = [a, b].sort((u, v) => sideOf(u) - sideOf(v));
  const end = points[side === 'left' ? 0 : 1],
    other = points[side === 'left' ? 1 : 0];
  const dx = end.x - other.x,
    dy = end.y - other.y,
    length = Math.hypot(dx, dy);
  return {
    a,
    b,
    end,
    driveAnchor: {
      x: end.x + (dx / length) * STRETCHER_EXTENSION,
      y: end.y + (dy / length) * STRETCHER_EXTENSION,
      z: STRETCHER_HEIGHT,
    },
  };
}

function attachment(n: Network, sw: Switch, branch: number, travel: number) {
  const p =
    junctionAttachment(n, sw, branch, travel) ??
    tongueAttachment(n, sw, branch, travel);
  return { x: p.x, y: p.y, z: STRETCHER_HEIGHT };
}
