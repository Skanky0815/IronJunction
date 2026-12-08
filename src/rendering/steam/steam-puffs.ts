import type { Puff } from './steam-field';
import type { Dice } from './steam-noise';

export type Vec3 = { x: number; y: number; z: number };
type Range = [number, number];
type Recipe = {
  jet: Range;
  life: Range;
  size: number;
  grown: Range;
  shade: Range;
  alpha: number;
  rise: number;
  drag: number;
  sway: number;
  scatter: number;
  lasting?: true;
};

export const WIND = { x: 1.25, y: -0.55, z: 0 };

export const RECIPES = {
  steam: {
    jet: [4.2, 5.4],
    life: [2.4, 3.8],
    size: 0.3,
    grown: [1.5, 2.2],
    shade: [0.04, 0.2],
    alpha: 0.5,
    rise: 1.1,
    drag: 2.2,
    sway: 0.3,
    scatter: 0.35,
  },
  smoke: {
    jet: [3.2, 4.4],
    life: [5.5, 8.5],
    size: 0.32,
    grown: [2.1, 3.0],
    shade: [0.38, 0.58],
    alpha: 0.3,
    rise: 0.85,
    drag: 1.7,
    sway: 0.55,
    scatter: 0.3,
  },
  drift: {
    jet: [0.9, 1.4],
    life: [3.5, 5.5],
    size: 0.2,
    grown: [1.0, 1.5],
    shade: [0.4, 0.6],
    alpha: 0.26,
    rise: 0.6,
    drag: 1.4,
    sway: 0.4,
    scatter: 0.15,
  },
  idle: {
    jet: [0.7, 1.1],
    life: [5, 8],
    size: 0.22,
    grown: [1.1, 1.7],
    shade: [0.4, 0.62],
    alpha: 0.38,
    rise: 0.65,
    drag: 1.2,
    sway: 0.35,
    scatter: 0.08,
    lasting: true,
  },
  firing: {
    jet: [1.3, 2],
    life: [6, 9],
    size: 0.24,
    grown: [1.4, 2],
    shade: [0.8, 0.95],
    alpha: 0.38,
    rise: 0.8,
    drag: 1.3,
    sway: 0.5,
    scatter: 0.12,
  },
  drain: {
    jet: [-0.3, 0.2],
    life: [1.3, 2.2],
    size: 0.16,
    grown: [1.1, 1.6],
    shade: [0, 0.05],
    alpha: 0.55,
    rise: 0.45,
    drag: 2.6,
    sway: 0.2,
    scatter: 0.5,
  },
  valve: {
    jet: [8, 10.5],
    life: [1.5, 2.4],
    size: 0.09,
    grown: [0.9, 1.4],
    shade: [0, 0.05],
    alpha: 0.48,
    rise: 1.4,
    drag: 2.1,
    sway: 0.25,
    scatter: 0.3,
  },
} satisfies Record<string, Recipe>;
export type PuffKind = keyof typeof RECIPES;

export type Gain = { alpha?: number; size?: number; shade?: number };
const NO_PUSH = { x: 0, y: 0, z: 0 };

export const longestLife = () =>
  Math.max(...Object.values(RECIPES).map((r) => r.life[1]));

export function puff(
  kind: PuffKind,
  at: Vec3,
  birth: number,
  roll: Dice,
  push: Vec3 = NO_PUSH,
  gain: Gain = {},
): Puff {
  const r: Recipe = RECIPES[kind],
    bulk = gain.size ?? 1;
  return {
    ...at,
    birth,
    vx: push.x + roll(-r.scatter, r.scatter),
    vy: push.y + roll(-r.scatter, r.scatter),
    vz: push.z + roll(...r.jet),
    life: roll(...r.life),
    size: r.size * bulk,
    grown: roll(...r.grown) * bulk,
    shade: Math.min(1, roll(...r.shade) + (gain.shade ?? 0)),
    alpha: Math.min(0.9, r.alpha * (gain.alpha ?? 1)),
    seed: roll(),
    rise: r.rise,
    drag: r.drag,
    sway: r.sway,
    lasting: r.lasting,
  };
}
