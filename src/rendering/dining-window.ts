import { diningCars, type Dining } from '../shared/dining-coaches';
import { expressWindows, expressSmallWindows } from './express-coach-spec';
import { expressWallPanels } from './express-coach-wall-panels';
import { point as p } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { WAGON_GLASS_ALPHA } from './wagon-glass';
import { diningEmblem } from './dining-signs';

const edge = 0x50321f;
function pane(
  x: number,
  w: number,
  s: number,
  low: number,
  high: number,
  frost: boolean,
) {
  const y = s * 1.516;
  const points = [
    p(x - w / 2, y, low),
    p(x + w / 2, y, low),
    p(x + w / 2, y, high),
    p(x - w / 2, y, high),
  ];
  return {
    ...surface(
      s > 0 ? points.toReversed() : points,
      frost ? 0xbab9a8 : 0x829694,
      frost ? undefined : 'litGlass',
    ),
    alpha: frost ? 1 : WAGON_GLASS_ALPHA,
  };
}
function corners(x: number, w: number, s: number) {
  return [-1, 1].map((d) => {
    const end = x + (d * w) / 2;
    const at = (u: number, z: number) => p(end - d * u, s * 1.529, 3.11 - z);
    return surface(
      [at(0, 0), at(0, 0.12), at(0.018, 0.056), at(0.055, 0.016), at(0.12, 0)],
      edge,
    );
  });
}
function vent(x: number, w: number, s: number) {
  const at = (u: number, r: number, z: number) => p(x + w * u, s * r, z);
  return [
    surface(
      [
        at(-0.5, 1.53, 3.1),
        at(0.5, 1.53, 3.1),
        at(0.5, 1.603, 3.025),
        at(-0.5, 1.603, 3.025),
      ],
      0x433e34,
    ),
    box(x - w / 2, s * 1.598 - 0.01, 3.01, w, 0.02, 0.022, 0xa18e6b),
  ];
}
function frame(x: number, w: number, s: number, base: number, split: number) {
  return [
    ...[-1, 1].map((d) =>
      box(
        x + d * (w / 2 + 0.013) - 0.02,
        s * 1.46 - 0.068,
        2.18,
        0.04,
        0.136,
        0.93,
        edge,
      ),
    ),
    ...[base, split, 3.11].map((z) =>
      box(
        x - w / 2 - 0.028,
        s * 1.47 - 0.065,
        z - 0.018,
        w + 0.056,
        0.13,
        0.036,
        edge,
      ),
    ),
  ];
}
function bars(x: number, split: number) {
  return [-2, -1, 0, 1, 2].map((i) =>
    box(x + i * 0.08 - 0.008, -1.54, split, 0.016, 0.016, 3.03 - split, edge),
  );
}
function lowerPanel(
  x: number,
  w: number,
  s: number,
  base: number,
  wood: number,
) {
  return box(
    x - w / 2,
    s * 1.45 - 0.05,
    2.18,
    w,
    0.1,
    base - 2.18,
    wood,
    'coachPaint',
  );
}
export function windowBay(
  v: Dining,
  s: number,
  x: number,
  w: number,
  small: boolean,
) {
  const split = small ? 2.79 : 2.96,
    wood = diningCars[v].color;
  const base = small ? 2.39 : 2.18;
  return [
    ...frame(x, w, s, base, split),
    ...corners(x, w, s),
    pane(x, w, s, base, split, small && s < 0),
    pane(x, w, s, split, 3.11, false),
    ...(small ? [lowerPanel(x, w, s, base, wood)] : []),
    ...(v === 'wr6u' ? vent(x, w, s) : []),
    ...(v === 'wr6u' && small && x > 6 && s < 0 ? bars(x, split) : []),
  ];
}
export function diningWall(v: Dining, s: number) {
  const wood = diningCars[v].color;
  return [
    ...expressWallPanels(v, s),
    ...expressWindows(v).flatMap(({ x, width }) =>
      windowBay(v, s, x, width, false),
    ),
    ...expressSmallWindows(v).flatMap(({ x, width }) =>
      windowBay(v, s, x, width, true),
    ),
    box(-8.14, s * 1.513 - 0.018, 2.115, 16.28, 0.036, 0.045, wood),
    box(-8.14, s * 1.51 - 0.014, 3.162, 16.28, 0.028, 0.027, edge),
    ...(v === 'wr4u' ? diningEmblem(s) : []),
  ];
}
