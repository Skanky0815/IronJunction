import { point, transform, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  craneHouse,
  craneJib,
  cranePortal,
  craneTip,
} from './harbour-crane-model';
import { QUAY_LEVEL, WATER_LEVEL } from './harbour-quay-model';
import { freightCrate, CRATE_SIZES } from './luggage-crate';

const sides = [-1, 1];
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: 'quay:' + id,
  origin: point(),
  shapes,
});

export function slingParts() {
  const hook = point(0, 0, 0);
  return [
    part('sling', [
      box(-1.28, -0.5, -1.69, 2.56, 1, 0.12, 0x927249, 'timber'),
      ...sides.flatMap((s) => [
        ...freightCrate(s * 0.59 - 0.55, -0.375, -1.57, CRATE_SIZES.large),
        ...sides.map((k) =>
          tube(
            point(s * 1.22, k * 0.5, -1.62),
            hook,
            0.036,
            0x65523b,
            'timber',
          ),
        ),
      ]),
    ]),
  ];
}

export function craneHead(loaded: boolean, height: number): Part[] {
  const load = loaded
    ? slingParts().map((p) => ({
        ...p,
        origin: point(0, craneTip().y, height - 0.5),
      }))
    : [];
  return [...craneHouse(), ...craneJib(height), ...load];
}

export function loadingCrane(yaw: number): Part[] {
  return [
    ...cranePortal(),
    ...craneHead(true, 4.8).map((p) => ({
      ...p,
      yaw,
      origin: transform(p.origin, point(), yaw),
    })),
  ];
}

export function quayFenders() {
  const height = QUAY_LEVEL - WATER_LEVEL;
  return [
    part('fenders', [
      ...[-8, -4, 0, 4, 8].flatMap((x) => [
        box(
          x - 0.18,
          0.16,
          -0.2,
          0.36,
          0.34,
          height + 0.48,
          0x695440,
          'platformWeatheredWood',
        ),
        ...[0.4, height - 0.25].map((z) =>
          box(x - 0.2, 0.14, z, 0.4, 0.39, 0.14, 0x393e3b, 'iron'),
        ),
      ]),
      ...ladder(height),
    ]),
  ];
}

function ladder(height: number) {
  return [
    ...sides.map((s) =>
      tube(
        point(2 + s * 0.36, 0.34, 0),
        point(2 + s * 0.36, 0.34, height + 0.73),
        0.045,
        0x363f3c,
        'platformIron',
      ),
    ),
    ...Array.from({ length: 10 }, (_, i) =>
      tube(
        point(1.64, 0.34, i * 0.34),
        point(2.36, 0.34, i * 0.34),
        0.035,
        0x49534c,
        'platformIron',
      ),
    ),
  ];
}

export function moorings(x: number, y: number, z: number, bollard: number) {
  return [
    part(
      'lines',
      sides.map((s) =>
        tube(
          point(s * x, y, z),
          point(s * bollard, -0.3, QUAY_LEVEL - WATER_LEVEL + 0.65),
          0.055,
          0x917456,
          'timber',
        ),
      ),
    ),
  ];
}

export function ripples() {
  return [
    part(
      'ripples',
      Array.from({ length: 44 }, (_, i) => {
        const x = 8 * Math.sin(i * 53),
          y = 8 * Math.cos(i * 13.8);
        const l = 0.48 + 0.39 * Math.cos(i * 25.8);
        return surface(
          [
            point(x - l, y, 0.015),
            point(x, y - 0.092, 0.015),
            point(x + l, y, 0.015),
            point(x + 0.2, y + 0.09, 0.015),
          ],
          i % 3 ? 0x637b7c : 0x43575c,
        );
      }),
    ),
  ];
}
