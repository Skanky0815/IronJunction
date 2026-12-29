import { bayGreen as green } from './bay-express';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { glazed, WAGON_GLASS } from './wagon-glass';

const iron = 0x393e3b,
  gold = 0xe5bd66,
  wood = 0x855634;
const half = 0.29,
  width = 0.62,
  stile = 0.07,
  depth = 0.044;
export const POCKET_TRAVEL = 0.53;
const centers = {
  bcl05: { '-1': -0.28, '1': 0.045 },
  cl06a: { '-1': -0.28, '1': -0.19 },
  cl06b: { '-1': -0.28, '1': -0.19 },
};
export type PocketCar = keyof typeof centers;
export const pocketCar = (v: string): v is PocketCar => v in centers;
export const pocketCenter = (v: PocketCar, e: number) =>
  centers[v][e < 0 ? '-1' : '1'];
export function pocketOpening(v: PocketCar, e: number) {
  const y = pocketCenter(v, e);
  return { from: y - half, to: y + half, bottom: 1.19, top: 3.08 };
}
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  origin,
  shapes,
});
function leaf(e: number) {
  const panel = (u: number, z: number, w: number, t: number, c = green) =>
    box(
      -depth / 2,
      Math.min(e * (half - u), e * (half - u - w)),
      z,
      depth,
      w,
      t,
      c,
      c === green ? 'coachPaint' : undefined,
    );
  const pane = panel(stile, 2.18, width - 2 * stile, 0.74);
  return [
    panel(0, 1.215, width, 0.965),
    panel(0, 2.92, width, 0.16),
    ...[0, width - stile].map((u) => panel(u, 2.18, stile, 0.74)),
    glazed({ ...pane, color: WAGON_GLASS, material: undefined }),
    ...[2.18, 2.44, 2.68, 2.895].map((z) =>
      panel(stile, z, width - 2 * stile, 0.025, wood),
    ),
    tube(
      p(e * 0.026, e * (half - 0.028), 1.82),
      p(e * 0.026, e * (half - 0.028), 2.055),
      0.01,
      gold,
    ),
  ];
}
export function pocketEndDoor(v: PocketCar, e: number, wall: number) {
  const x = e * (wall - 0.043),
    y = pocketCenter(v, e);
  const strip = (from: number, z: number, w: number, t: number) =>
    box(e * (wall + 0.004) - 0.007, y + from, z, 0.014, w, t, iron);
  return [
    part('door-track:' + e, [
      box(x - 0.041, y - half, 1.19, 0.082, 2 * half, 0.024, iron),
      strip(-half - 0.035, 1.19, 0.035, 1.925),
      strip(half, 1.19, 0.035, 1.925),
      strip(-half, 3.08, 2 * half, 0.035),
    ]),
    part('door:' + e, leaf(e), p(x, y)),
  ];
}
