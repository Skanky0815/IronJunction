import { point, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { freightCrate, CRATE_SIZES } from './luggage-crate';

const black = 0x252f35,
  ivory = 0xede0bd,
  ochre = 0xc68a44;
const sides = [-1, 1];
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: 'ship:' + id,
  origin: point(),
  shapes,
});
const line = (a: Vec3, b: Vec3, r = 0.036, color = black) =>
  tube(a, b, r, color, color === black ? 'platformIron' : 'stationPaint');

const edge = [
  [-1, 0],
  [-0.86, -0.61],
  [-0.63, -0.95],
  [-0.43, -1],
  [0.59, -1],
  [0.87, -0.78],
  [0.98, -0.42],
  [1, 0],
  [0.98, 0.42],
  [0.87, 0.78],
  [0.59, 1],
  [-0.43, 1],
  [-0.63, 0.95],
  [-0.86, 0.61],
];

function hull(l: number, w: number, z: number) {
  const rim = edge.map(([x, y]) => point(x * l, y * w, z));
  const ring = (h: number, k: number) =>
    edge.map(([x, y]) => point(x * l * k, y * w * k, h));
  const band = (a: Vec3[], b: Vec3[], color: number) =>
    a.map((p, i) => {
      const j = (i + 1) % a.length;
      return surface([p, a[j], b[j], b[i]], color, 'platformIron');
    });
  const boot = ring(0.35, 0.96);
  return part('hull', [
    ...band(ring(-0.25, 0.94), boot, 0x96432e),
    ...band(boot, rim, black),
    ...band(rim, ring(z + 0.21, 1), ivory),
    surface(rim, 0x97795a, 'platformWood'),
  ]);
}

function cabin(x: number, z: number, l: number, w: number, h: number) {
  return [
    box(x - l / 2, -w / 2, z, l, w, h, ivory, 'stationPaint'),
    box(
      x - l / 2 - 0.25,
      -w / 2 - 0.25,
      z + h,
      l + 0.5,
      w + 0.5,
      0.15,
      0x556861,
      'roofingFelt',
    ),
    ...windows(x, z + h - 0.94, l, w),
  ];
}

function windows(x: number, z: number, l: number, w: number) {
  const pane = 0x30474d;
  return sides.flatMap((s) => [
    ...Array.from({ length: l }, (_, i) =>
      box(
        x - l / 2 + 0.23 + i,
        (s * w) / 2 - 0.025,
        z,
        0.57,
        0.05,
        0.68,
        pane,
        'windowGlass',
      ),
    ),
    ...Array.from({ length: w }, (_, i) =>
      box(
        x + (s * l) / 2 - 0.025,
        -w / 2 + 0.23 + i,
        z,
        0.05,
        0.57,
        0.68,
        pane,
        'windowGlass',
      ),
    ),
  ]);
}

function funnel(x: number, z: number, h: number, r: number) {
  const at = (t: number) => point(x + 0.45 * t, 0, z + h * t);
  return [
    line(at(0), at(0.65), r, 0xb45433),
    line(at(0.65), at(0.75), r, ivory),
    line(at(0.75), at(1), r, black),
    line(at(0.97), at(1), r * 1.1, black),
  ];
}

function mast(s: number) {
  const x = s * 18.5,
    top = point(x, 0, 17),
    tip = point(s * 10, 1, 10);
  return part('derrick' + s, [
    line(point(x, 0, 2.4), top, 0.145, ochre),
    line(point(x, 0, 3.8), tip, 0.12, ochre),
    line(top, tip),
    line(tip, point(tip.x, 1, 4.4)),
    line(top, point(25 * s, 0, 2.4)),
    line(point(x, -2, 14), point(x, 2, 14), 0.065, ivory),
    ...sides.map((k) => line(point(x, 0, 14), point(x + s, k * 3.1, 2.4))),
  ]);
}

function hold(x: number) {
  return [
    box(x - 4, -2.62, 2.4, 8, 5.24, 0.22, 0x43382e, 'platformWeatheredWood'),
    ...sides.flatMap((s) => [
      box(x - 4, s * 2.6 - 0.08, 2.6, 8, 0.16, 0.51, black, 'iron'),
      box(x + s * 3.92 - 0.08, -2.52, 2.6, 0.16, 5.04, 0.51, black, 'iron'),
    ]),
    ...[-3.65, -2.45, -1.25, 0.05].flatMap((dx) =>
      [-2, -1.1, -0.2, 0.7].map((y) =>
        box(
          x + dx,
          y,
          2.62,
          1.14,
          0.84,
          0.72,
          y < 0 ? 0xaf8a5a : 0xc2a575,
          'platformWood',
        ),
      ),
    ),
    ...[1.4, 2.6].flatMap((dx) =>
      [-2, -1, 0, 1].flatMap((y) =>
        freightCrate(x + dx, y, 2.62, CRATE_SIZES.large),
      ),
    ),
  ];
}

function rails(s: number) {
  const y = 4.12 * s;
  return [
    line(point(-13, y, 3.36), point(15, y, 3.36), 0.045, ivory),
    ...Array.from({ length: 15 }, (_, i) =>
      line(point(i * 2 - 13, y, 2.4), point(i * 2 - 13, y, 3.36), 0.037, ivory),
    ),
    ...[-12, -8, -4, 0, 4, 8, 12].map((x) =>
      line(point(x, 4.18 * s, 1.6), point(x, 4.29 * s, 1.6), 0.19, ochre),
    ),
  ];
}

export function steamerParts(): Part[] {
  return [
    hull(27, 4.25, 2.4),
    ...sides.map(mast),
    part('cargo', [...hold(-10.8), ...hold(-2.2), ...hold(14.1)]),
    part('bridge', [
      ...cabin(6, 2.4, 8, 6, 2.4),
      ...cabin(4, 4.95, 3, 5, 2.1),
      ...funnel(7.7, 4.95, 5.8, 0.93),
      ...sides.flatMap(rails),
      ...sides.flatMap((s) => [
        line(point(7.7, 0, 9), point(9, s * 3.5, 2.4)),
        line(point(5.8, s * 2.3, 5.3), point(9.8, s * 2.3, 5.3), 0.45, ivory),
      ]),
      line(point(-18.5, 0, 16), point(18.5, 0, 16)),
    ]),
  ];
}

export function tugParts(): Part[] {
  return [
    hull(9.4, 2.45, 1.23),
    part('wheelhouse', [
      ...cabin(0, 1.23, 9, 3, 1.75),
      ...cabin(-2.5, 3.13, 3, 3, 1.84),
      ...funnel(1.3, 3.13, 4.2, 0.57),
      line(point(-5.4, 0, 1.23), point(-5.4, 0, 8.5), 0.09, ochre),
      line(point(-5.4, 0, 8.5), point(-8.6, 0, 1.23)),
      ...sides.flatMap((s) =>
        [-4, -1, 2, 5].map((x) =>
          line(point(x, s * 2.38, 0.5), point(x, s * 2.38, 1.42), 0.24),
        ),
      ),
    ]),
  ];
}
