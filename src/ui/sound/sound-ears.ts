import type { Point } from '../../shared/types';
import type { CameraView } from '../../rendering/world-view-types';
import { toScreen, toWorld } from '../../rendering/camera-transform';

type Viewport = { clientWidth: number; clientHeight: number };
export type Ears = {
  at: Point;
  height: number;
  exterior?: number;
  side: (p: Point) => number;
  beyond: (p: Point) => number;
  fadeMeters: number;
};
export type Placement = {
  gain: number;
  cutoff: number;
  pan: number;
  echo: number;
};

const HEIGHT_PER_SHOWN_METER = 0.6;
const CAB_HEIGHT = 4;
const HALF_LOUD_METERS = 35;
const DULL_METERS = 60;
const BRIGHTEST = 18000;
const DULLEST = 900;
const WIDEST = 0.7;
const ECHO_METERS = 150;
const MOST_ECHO = 4;
const CAB_EARSHOT_METERS = 250;
const WIDEST_FADE_METERS = 100;
const SHORTEST_FADE_METERS = 20;

export function mapEars(view: CameraView, viewport: Viewport): Ears {
  const half = viewport.clientWidth / 2;
  const middle = viewport.clientHeight / 2;
  const height = (middle * 2 * HEIGHT_PER_SHOWN_METER) / view.scale;
  return {
    at: toWorld(view, { x: half, y: middle }),
    height,
    side: (p) => (toScreen(view, p).x - half) / half,
    beyond: (p) => {
      const q = toScreen(view, p);
      const across = Math.abs(q.x - half) - half;
      const down = Math.abs(q.y - middle) - middle;
      return Math.max(0, across, down) / view.scale;
    },
    fadeMeters: Math.max(
      SHORTEST_FADE_METERS,
      WIDEST_FADE_METERS - height * 0.6,
    ),
  };
}

export function cabEars(
  eye: Point & { angle: number },
  yaw: number,
  leaning = false,
): Ears {
  const right = {
    x: -Math.sin(eye.angle + yaw),
    y: Math.cos(eye.angle + yaw),
  };
  return {
    at: eye,
    exterior: leaning ? 0.91 : 0.57,
    height: CAB_HEIGHT,
    side: (p) => {
      const dx = p.x - eye.x;
      const dy = p.y - eye.y;
      const reach = Math.max(CAB_HEIGHT, Math.hypot(dx, dy) / 2);
      return (dx * right.x + dy * right.y) / reach;
    },
    beyond: (p) =>
      Math.max(0, Math.hypot(p.x - eye.x, p.y - eye.y) - CAB_EARSHOT_METERS),
    fadeMeters: CAB_EARSHOT_METERS,
  };
}

function presence(ears: Ears, p: Point) {
  const left = Math.max(0, 1 - ears.beyond(p) / ears.fadeMeters);
  return left * left * (3 - 2 * left);
}

export function placeSound(ears: Ears, p: Point): Placement {
  const ground = Math.hypot(p.x - ears.at.x, p.y - ears.at.y);
  const distance = Math.hypot(ground, ears.height);
  const side = ears.side(p);
  return {
    gain:
      ((ears.exterior ?? 1) * presence(ears, p)) /
      (1 + (distance / HALF_LOUD_METERS) ** 1.3),
    cutoff:
      DULLEST +
      (BRIGHTEST * (ears.exterior ?? 1) ** 2 - DULLEST) /
        (1 + distance / DULL_METERS) ** 1.3,
    pan: (WIDEST * side) / Math.hypot(1, side),
    echo: Math.min(MOST_ECHO, 1 + distance / ECHO_METERS),
  };
}
