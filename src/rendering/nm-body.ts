import { point, transform, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const sides = [-1, 1];
const ivory = 0xfff9e9,
  trim = 0xb9b6a4,
  iron = 0x414941;
const part = (id: string, shapes: Part['shapes'], origin = point()): Part => ({
  id: 'nm:' + id,
  parent: 'nm',
  origin,
  shapes,
});
const roofHeight = (y: number) => 3.35 + 0.222 * (1 - (y / 1.48) ** 2);

function roof() {
  const panels = Array.from({ length: 16 }, (_, i) => {
    const y = -1.48 + i * 0.185,
      next = y + 0.185;
    const end = Math.abs(y + 0.0925) < 0.74 ? 2.69 : 3.1;
    return surface(
      [
        point(-3.8, y, roofHeight(y)),
        point(end, y, roofHeight(y)),
        point(end, next, roofHeight(next)),
        point(-3.8, next, roofHeight(next)),
      ],
      0x87887c,
      'wagonRoof',
    );
  });
  return [
    ...panels,
    ...sides.map((s) =>
      box(-3.8, s * 1.46 - 0.025, 3.29, 6.9, 0.05, 0.07, 0x676b61),
    ),
  ];
}

function endWall(x: number, direction: number) {
  return [
    box(x, -1.395, 1.3, 0.16, 2.79, 2.05, ivory, 'wagonWhite'),
    surface(
      [
        point(x, -1.395, 3.34),
        point(x, 1.395, 3.34),
        ...Array.from({ length: 17 }, (_, i) => {
          const y = 1.395 - (i * 2.79) / 16;
          return point(x, y, roofHeight(y));
        }),
      ].map((p) => point(p.x + (direction > 0 ? 0.16 : 0), p.y, p.z)),
      ivory,
      'wagonWhite',
    ),
  ];
}

function seams(s: number) {
  const y = s * 1.398;
  return Array.from({ length: 51 }, (_, i) => {
    const x = -3.57 + i * 0.128;
    const z = Math.abs(x) < 0.78 ? 3.03 : 1.32;
    const a = point(x, y, z),
      b = point(x + 0.012, y, z);
    const points = [a, point(x, y, 3.29), point(x + 0.012, y, 3.29), b];
    return {
      ...surface(s > 0 ? points : points.reverse(), 0xbdb9aa),
      detail: 2 as const,
    };
  });
}

function sideWall(s: number) {
  const y = s * 1.315 - 0.08;
  return [
    ...seams(s),
    box(-3.54, y, 1.3, 2.83, 0.16, 2.05, ivory, 'wagonWhite'),
    box(0.71, y, 1.3, 2.29, 0.16, 2.05, ivory, 'wagonWhite'),
    box(-0.71, y, 2.96, 1.42, 0.16, 0.39, ivory, 'wagonWhite'),
    box(-3.7, s * 1.39 - 0.035, 1.22, 6.7, 0.07, 0.1, trim),
    ...[-3.65, -0.75, 0.75, 2.95].map((x) =>
      box(x - 0.04, s * 1.395 - 0.02, 1.32, 0.08, 0.04, 1.99, trim),
    ),
    box(-0.81, s * 1.41 - 0.06, 2.96, 1.62, 0.12, 0.065, 0x77796b),
  ];
}

export function nmHinge(s: number, d: number, open: number) {
  const yaw = (-s * d * open * Math.PI) / 2;
  const hinge = point(d * 0.724, s * 1.47, 1.315);
  const origin = transform(point(-d * 0.724, -s * 0.13), hinge, yaw);
  return { origin, yaw };
}

function leaf(s: number, d: number, open: number) {
  const x = d < 0 ? -0.702 : 0.008;
  const shapes = [
    box(x, -0.09, 0, 0.694, 0.18, 1.63, ivory, 'wagonWhite'),
    ...[0.03, 1.51].map((z) =>
      box(x, s * 0.1 - 0.02, z, 0.694, 0.04, 0.09, trim),
    ),
    ...[0.045, 0.78, 1.51].flatMap((z) => [
      box(d < 0 ? -0.72 : 0.29, s * 0.13 - 0.018, z, 0.43, 0.036, 0.065, iron),
      tube(
        point(d * 0.724, s * 0.13, z - 0.05),
        point(d * 0.724, s * 0.13, z + 0.12),
        0.035,
        iron,
      ),
    ]),
    tube(
      point(d * 0.066, s * 0.135, 0.04),
      point(d * 0.066, s * 0.135, 1.59),
      0.023,
      iron,
    ),
  ];
  if (d > 0) shapes.push(...latch(s));
  return { ...part(`door:${s}:${d}`, shapes), ...nmHinge(s, d, open) };
}

function latch(s: number) {
  return [
    box(-0.12, s * 0.16 - 0.025, 0.8, 0.32, 0.05, 0.085, iron),
    tube(point(0.14, s * 0.16, 0.81), point(0.22, s * 0.18, 0.5), 0.025, iron),
  ];
}

export function whiteCab(part: Part): Part {
  return {
    ...part,
    shapes: part.shapes.map((shape) =>
      shape.material === 'wagonCabWood'
        ? { ...shape, material: 'wagonWhite', color: ivory }
        : shape,
    ),
  };
}

function iceBox() {
  return part(
    'ice-box',
    [
      box(-0.24, -1.2, 0, 0.48, 2.4, 0.07, 0x737e79),
      ...sides.flatMap((s) => [
        box(s * 0.22 - 0.02, -1.2, 0, 0.04, 2.4, 1.62, 0x8c9996),
        box(-0.22, s * 1.18 - 0.02, 0, 0.44, 0.04, 1.62, 0x8c9996),
      ]),
      tube(point(0, 0, 0), point(0, 0, -0.48), 0.038, iron),
    ],
    point(-3.29, 0, 1.3),
  );
}

export function nmBody(
  cutaway: boolean,
  openSide: number,
  opening = openSide ? 1 : 0,
) {
  return [
    part('floor', [
      box(-3.7, -1.395, 1.2, 6.35, 2.79, 0.1, 0x897456, 'timber'),
    ]),
    part('ends', [...endWall(-3.7, -1), ...endWall(2.49, 1)]),
    ...sides.flatMap((s) => [
      part('wall:' + s, sideWall(s)),
      ...sides.map((d) =>
        leaf(s, d, !openSide || s === openSide ? opening : 0),
      ),
    ]),
    iceBox(),
    ...(cutaway ? [] : [part('roof', roof())]),
  ];
}
