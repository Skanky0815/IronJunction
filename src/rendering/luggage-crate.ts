import { box, tube } from './platform-primitives';
import { point, placeAssembly } from './modular/assembly';
import type { Part } from './modular/assembly';

export const CRATE_SIZES = {
  small: { width: 0.6, depth: 0.45, height: 0.42 },
  medium: { width: 0.85, depth: 0.62, height: 0.62 },
  large: { width: 1.1, depth: 0.75, height: 0.85 },
};
export type CrateSize = keyof typeof CRATE_SIZES;
export function luggageCrate(size: CrateSize): Part['shapes'] {
  const { width: w, depth: d, height: h } = CRATE_SIZES[size];
  return [
    box(
      0.018,
      0.018,
      0.018,
      w - 0.036,
      d - 0.036,
      h - 0.036,
      0x897456,
      'platformWood',
    ),
    ...cratePlanks(w, d, h),
    ...battens(w, d, h),
    ...nails(w, d, h),
    box(w * 0.36, -0.013, h * 0.45, w * 0.22, 0.008, h * 0.2, 0xd2c7a6),
    box(w * 0.35, d * 0.35, h + 0.006, w * 0.25, d * 0.25, 0.005, 0xd2c7a6),
  ];
}
function cratePlanks(w: number, d: number, h: number) {
  const rows = Math.ceil(h / 0.115),
    tops = Math.ceil(d / 0.11);
  return [
    ...Array.from({ length: rows }, (_, i) =>
      crateRow(w, d, (i * h) / rows, h / rows - 0.006),
    ).flat(),
    ...Array.from({ length: tops }, (_, i) =>
      box(
        0,
        (i * d) / tops,
        h - 0.022,
        w,
        d / tops - 0.004,
        0.025,
        0xb29b73,
        'platformWood',
      ),
    ),
  ];
}
function crateRow(w: number, d: number, z: number, h: number) {
  return [-1, 1].flatMap((side) => [
    box(
      0,
      side < 0 ? -0.005 : d - 0.02,
      z,
      w,
      0.025,
      h,
      0xa18b66,
      'platformWood',
    ),
    box(
      side < 0 ? -0.005 : w - 0.02,
      0,
      z,
      0.025,
      d,
      h,
      0x927c59,
      'platformWood',
    ),
  ]);
}
function battens(w: number, d: number, h: number) {
  return [
    ...[0.06, w - 0.12].flatMap((x) => verticalBatten(x, d, h)),
    ...[-1, 1].flatMap((s) =>
      [0.06, h - 0.12].map((z) =>
        box(
          s < 0 ? -0.028 : w - 0.006,
          0,
          z,
          0.034,
          d,
          0.06,
          0x89704c,
          'platformWood',
        ),
      ),
    ),
  ];
}
function verticalBatten(x: number, d: number, h: number) {
  return [
    ...[-1, 1].map((s) =>
      box(
        x,
        s < 0 ? -0.028 : d - 0.006,
        0,
        0.06,
        0.034,
        h,
        0x89704c,
        'platformWood',
      ),
    ),
    box(x, -0.025, h, 0.06, d + 0.05, 0.035, 0x9c835c, 'platformWood'),
  ];
}
function nails(w: number, d: number, h: number) {
  return [0.09, w - 0.09].flatMap((x) =>
    [0.06, h - 0.06].flatMap((z) =>
      [-1, 1].map((s) =>
        tube(
          point(x, s < 0 ? -0.033 : d + 0.029, z),
          point(x, s < 0 ? -0.037 : d + 0.033, z),
          0.008,
          0x4c4940,
        ),
      ),
    ),
  );
}
export function placedLuggageCrate(size: CrateSize) {
  return placeAssembly(
    {
      id: 'crate',
      parts: [
        {
          id: 'crate',
          origin: point(),
          shapes: luggageCrate(size),
          anchors: {
            base: point(),
            grip: point(
              CRATE_SIZES[size].width / 2,
              0,
              CRATE_SIZES[size].height / 2,
            ),
          },
        },
      ],
    },
    {},
  );
}
