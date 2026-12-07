import { flowerBoxShapes } from './flower-box-model';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

function arch(width: number, height: number, z: number, y: number) {
  const rise = 0.24;
  return [
    point(-width / 2, y, z),
    point(width / 2, y, z),
    ...Array.from({ length: 13 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return point(
        (Math.cos(a) * width) / 2,
        y,
        z + height - rise + Math.sin(a) * rise,
      );
    }),
  ];
}
export function stationWindow(
  width: number,
  z: number,
  door = false,
  height = door ? 2.35 : 2.05,
) {
  return [
    surface(arch(width + 0.2, height + 0.08, z - 0.04, 0.015), 0x533d33),
    surface(arch(width, height, z, 0.04), 0xe7e2ce, 'stationPaint'),
    surface(
      arch(width - 0.14, height - 0.13, z + 0.06, 0.05),
      0x657d7b,
      'litGlass',
    ),
    ...windowCurtains(width, z, height),
    ...windowJoinery(width, z, height, door),
    ...brickArch(width, z + height - 0.24),
    ...(door || height < 2
      ? []
      : flowerBoxShapes(width + 0.1, point(0, 0.15, z))),
  ];
}
function windowJoinery(w: number, z: number, h: number, door: boolean) {
  return [
    ...[-w / 2, w / 2 - 0.065].map((x) =>
      box(x, 0.06, z, 0.065, 0.055, h - 0.24, 0xe7e2ce, 'stationPaint'),
    ),
    box(-0.025, 0.06, z, 0.05, 0.055, h - 0.03, 0xf0ead8, 'stationPaint'),
    ...[0.7, 1.35]
      .filter((dz) => dz < h - 0.25)
      .map((dz) =>
        box(-w / 2, 0.06, z + dz, w, 0.055, 0.045, 0xe7e2ce, 'stationPaint'),
      ),
    ...(door ? doorJoinery(w, z) : []),
    box(
      -w / 2 - 0.1,
      -0.02,
      z - 0.065,
      w + 0.2,
      0.23,
      0.065,
      0xa2654b,
      'hutBrick',
    ),
  ];
}
function brickArch(w: number, z: number) {
  return Array.from({ length: 13 }, (_, i) => {
    const a = (i * Math.PI) / 13 + 0.009,
      b = ((i + 1) * Math.PI) / 13 - 0.009;
    const p = (angle: number, outer: boolean) =>
      point(
        Math.cos(angle) * (w / 2 + (outer ? 0.22 : 0.035)),
        0.025,
        z + Math.sin(angle) * (outer ? 0.43 : 0.27),
      );
    return surface(
      [p(a, false), p(a, true), p(b, true), p(b, false)],
      0xab7255,
    );
  });
}

function windowCurtains(w: number, z: number, height: number) {
  return [-1, 1].flatMap((side) => {
    const p = (inset: number, dz: number) =>
      point(side * (w / 2 - inset), 0.055, z + dz);
    return [
      surface(
        [
          p(0.08, 0.1),
          p(0.25, 0.12),
          p(0.36, height - 0.25),
          p(0.08, height - 0.25),
        ],
        0xfbf8ed,
        'stationPaint',
      ),
      ...[0.12, 0.17, 0.22].map((inset) =>
        surface(
          [
            p(inset, 0.14),
            p(inset + 0.018, 0.14),
            p(inset + 0.05, height - 0.28),
            p(inset + 0.033, height - 0.28),
          ],
          0xe2ddd0,
          'stationPaint',
        ),
      ),
    ];
  });
}

function doorJoinery(w: number, z: number) {
  return [
    box(
      -w / 2 + 0.07,
      0.08,
      z,
      w - 0.14,
      0.055,
      0.68,
      0x36554a,
      'platformGreenWood',
    ),
    box(w / 2 - 0.17, 0.14, z + 1.0, 0.09, 0.02, 0.025, 0xb8a66e),
  ];
}

export function stationOculus(z: number) {
  return [
    tube(point(0, 0.01, z), point(0, 0.035, z), 0.31, 0x9a624b, 'hutBrick'),
    tube(point(0, 0.04, z), point(0, 0.06, z), 0.25, 0xe7e2ce, 'stationPaint'),
    tube(
      point(0, 0.065, z),
      point(0, 0.075, z),
      0.19,
      0x657d7b,
      'stationPaint',
    ),
    box(-0.013, 0.08, z - 0.19, 0.026, 0.015, 0.38, 0xe7e2ce, 'stationPaint'),
  ];
}
