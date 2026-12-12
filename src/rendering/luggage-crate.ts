import { box, surface } from './platform-primitives';
import { point, placeAssembly } from './modular/assembly';
import type { Part } from './modular/assembly';

export const CRATE_SIZES = {
  small: { width: 0.6, depth: 0.45, height: 0.42 },
  medium: { width: 0.85, depth: 0.62, height: 0.62 },
  large: { width: 1.1, depth: 0.75, height: 0.85 },
};
export type CrateSize = keyof typeof CRATE_SIZES;
export function luggageCrate(size: CrateSize): Part['shapes'] {
  return freightCrate(0, 0, 0, CRATE_SIZES[size]);
}

function waybill(x: number, b: number, z: number, w: number, h: number) {
  return surface(
    [
      point(x + w * 0.36, b, z + h * 0.4),
      point(x + w * 0.64, b, z + h * 0.4),
      point(x + w * 0.64, b, z + h * 0.63),
      point(x + w * 0.36, b, z + h * 0.63),
    ],
    0xe2d6b7,
  );
}
export function freightCrate(
  x: number,
  y: number,
  z: number,
  size: typeof CRATE_SIZES.medium,
) {
  const { width: w, depth: d, height: h } = size;
  const wood = (
    a: number,
    b: number,
    c: number,
    l: number,
    t: number,
    u: number,
    color = 0x89704c,
  ) => box(x + a, y + b, z + c, l, t, u, color, 'cargoWood');
  return [
    wood(0.03, 0.03, 0, w - 0.06, d - 0.06, h - 0.035, 0xab9167),
    ...[0.065, w - 0.135].map((a) => wood(a, 0, 0, 0.07, d, h, 0x927752)),
    ...[0.05, h - 0.15].map((c) => wood(0, 0.024, c, w, d - 0.048, 0.07)),
    ...[y + 0.028, y + d - 0.028].map((b) => waybill(x, b, z, w, h)),
  ];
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
