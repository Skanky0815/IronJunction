import type { Daylight } from './daylight';

type Rgb = [number, number, number];
export type Haze = { color: Rgb; strength: number };

export const HAZE_STRENGTH = { noon: 0.07, twilight: 0.17, night: 0.09 };
export const HAZE_REACH = { near: 90, far: 450 };
const DAY: Rgb = [0.8, 0.86, 0.93];
const WARM: Rgb = [1, 0.76, 0.58];
const NIGHT: Rgb = [0.12, 0.15, 0.25];
const LOW_SUN = [Math.sin(0.07), Math.sin(0.5)];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: Rgb, b: Rgb, t: number) =>
  a.map((v, i) => v + (b[i] - v) * t) as Rgb;

function smooth(from: number, to: number, v: number) {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function twilight(d: Daylight) {
  const height = d.sun[2] / (Math.hypot(...d.sun) || 1),
    low = 1 - smooth(LOW_SUN[0], LOW_SUN[1], height);
  return low * (1 - d.glow * d.glow);
}

export function hazeOf(d: Daylight): Haze {
  const dusk = twilight(d),
    night = d.glow * d.glow,
    { noon, twilight: glow, night: dark } = HAZE_STRENGTH;
  return {
    color: mix(mix(DAY, WARM, clamp(dusk * 1.4)), NIGHT, night),
    strength: noon + glow * dusk + dark * night,
  };
}

export function hazeReach(depth: number) {
  return smooth(HAZE_REACH.near, HAZE_REACH.far, depth);
}

export function groundDepth(
  view: { scale: number; squash?: number },
  height: number,
) {
  return height / (view.scale * (view.squash ?? 1));
}
