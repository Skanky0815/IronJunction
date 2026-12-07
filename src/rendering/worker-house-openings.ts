import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, frontFace } from './platform-primitives';
import { flowerBoxShapes } from './flower-box-model';
import type { HouseOpening } from './worker-house-layout';

export function workerOpening(
  parent: string,
  id: string,
  o: HouseOpening,
  options: { flowers?: boolean; origin?: Vec3 } = {},
): Part {
  return {
    id: `${parent}:opening:${id}`,
    parent,
    origin: options.origin ?? point(o.x, 0, o.z),
    anchors: { sill: point(0, 0.12), center: point(0, 0, o.height / 2) },
    shapes: [
      ...openingFrame(o),
      ...(o.door ? doorPanels(o) : windowPanes(o, options.flowers ?? true)),
    ],
  };
}
function openingFrame(o: HouseOpening) {
  const w = o.width,
    h = o.height,
    c = o.door ? 0x38564a : 0xe9e5d7;
  return [
    box(-w / 2, -0.15, 0, w, 0.08, h, 0x3e3730),
    ...[-1, 1].map((s) =>
      box(
        s * (w / 2 - 0.035) - 0.035,
        -0.1,
        0,
        0.07,
        0.13,
        h,
        c,
        'stationPaint',
      ),
    ),
    ...[0, h - 0.065].map((z) =>
      box(-w / 2, -0.1, z, w, 0.13, 0.065, c, 'stationPaint'),
    ),
    openingSill(w),
    ...lintelBricks(w, h),
  ];
}
function openingSill(w: number) {
  return box(
    -w / 2 - 0.09,
    -0.1,
    -0.065,
    w + 0.18,
    0.29,
    0.065,
    0x9c5d45,
    'hutBrick',
  );
}
function lintelBricks(w: number, h: number) {
  return [
    box(-w / 2 - 0.08, -0.02, h, w + 0.16, 0.055, 0.22, 0x99583e, 'hutBrick'),
  ];
}
function windowPanes(o: HouseOpening, flowers: boolean) {
  return [
    ...glazing(o.width, o.height),
    ...(flowers && o.height > 1
      ? flowerBoxShapes(o.width + 0.02, point(0, 0.09, -0.02), 'mixed')
      : []),
  ];
}
function glazing(w: number, h: number) {
  const pane = 0x667c78,
    curtain = 0xf3eee1,
    bar = 0xf1eddf;
  return [
    frontFace(
      -w / 2 + 0.075,
      -0.055,
      0.075,
      w - 0.15,
      0.018,
      h - 0.15,
      pane,
      'windowGlass',
    ),
    ...[-w / 2 + 0.09, w / 2 - 0.25].map((x) =>
      frontFace(x, -0.031, 0.1, 0.16, 0.005, h - 0.22, curtain),
    ),
    box(-0.027, -0.015, 0.06, 0.054, 0.045, h - 0.12, bar),
    box(-w / 2 + 0.06, -0.015, h * 0.65, w - 0.12, 0.045, 0.055, bar),
  ];
}
function doorPanels(o: HouseOpening) {
  const w = o.width,
    h = o.height;
  return [
    box(
      -w / 2 + 0.07,
      -0.055,
      0.06,
      w - 0.14,
      0.04,
      h - 0.12,
      0x3c5647,
      'platformGreenWood',
    ),
    ...[0.25, 0.8].map((z) =>
      box(-w / 2 + 0.15, -0.005, z, w - 0.3, 0.022, 0.4, 0x456353),
    ),
    box(-w / 2 + 0.15, -0.005, h - 0.7, w - 0.3, 0.025, 0.45, 0x84938b),
    box(-0.023, 0.022, h - 0.7, 0.046, 0.025, 0.45, 0x385248),
    box(w / 2 - 0.18, 0.035, 1.03, 0.1, 0.022, 0.024, 0x423e32),
  ];
}
