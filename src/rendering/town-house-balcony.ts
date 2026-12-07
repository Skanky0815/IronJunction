import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  TOWN_PALETTES,
  townLevel,
  type TownOptions,
} from './town-house-layout';
export function townBalconies(o: TownOptions, x = 0): Part[] {
  return Array.from({ length: Number(o.floors) - 1 }, (_, floor) => ({
    id: 'town:balcony:' + floor,
    parent: 'town',
    origin: point(x, 4.2, townLevel(floor + 1) - 0.2),
    anchors: { standing: point(0, 0.8, 0.05) },
    shapes: balconyGeometry(o),
  }));
}
const rail = (
  a: ReturnType<typeof point>,
  b: ReturnType<typeof point>,
  radius = 0.018,
) => tube(a, b, radius, 0x414f46, 'platformIron');
function balconyShapes(o: TownOptions): Part['shapes'] {
  return [
    box(
      -1.3,
      0,
      -0.13,
      2.6,
      1.25,
      0.15,
      TOWN_PALETTES[o.palette].trim,
      'platformStone',
    ),
    ...[-1, 1].flatMap((s) => balconySides(o, s)),
    ...[0.18, 1.05].map((z) =>
      rail(point(-1.25, 1.2, z), point(1.25, 1.2, z), 0.03),
    ),
    ...Array.from({ length: 11 }, (_, i) =>
      rail(
        point(-1.15 + i * 0.23, 1.2, 0.18),
        point(-1.15 + i * 0.23, 1.2, 1.05),
      ),
    ),
  ];
}
function balconySides(o: TownOptions, s: number): Part['shapes'] {
  return [
    rail(point(s * 1.25, 0, 1.05), point(s * 1.25, 1.2, 1.05), 0.035),
    rail(point(s * 1.25, 1.2, 0.03), point(s * 1.25, 1.2, 1.05), 0.035),
    surface(
      [point(s, 0, -0.6), point(s, 1.05, -0.13), point(s, 0, -0.13)],
      TOWN_PALETTES[o.palette].trim,
      'platformStone',
    ),
    ...[0.3, 0.6, 0.9].map((y) =>
      rail(point(s * 1.25, y, 0.18), point(s * 1.25, y, 1.05)),
    ),
  ];
}

function balconyGeometry(o: TownOptions): Part['shapes'] {
  const shapes = balconyShapes(o);
  return o.bay === 'balconySmall'
    ? shapes.map((s) =>
        s.kind === 'box'
          ? {
              ...s,
              from: point(s.from.x * 0.65, s.from.y * 0.4, s.from.z),
              size: point(s.size.x * 0.65, s.size.y * 0.4, s.size.z),
            }
          : s.kind === 'tube'
            ? {
                ...s,
                from: point(s.from.x * 0.65, s.from.y * 0.4, s.from.z),
                to: point(s.to.x * 0.65, s.to.y * 0.4, s.to.z),
              }
            : {
                ...s,
                points: s.points.map((p) => point(p.x * 0.65, p.y * 0.4, p.z)),
              },
      )
    : o.bay === 'balconyStone'
      ? [shapes[0], ...stoneGuard(o)]
      : shapes;
}
function stoneGuard(o: TownOptions): Part['shapes'] {
  const c = TOWN_PALETTES[o.palette].trim;
  return [
    box(-1.3, 1.1, 0.05, 2.6, 0.16, 0.22, c, 'platformStone'),
    box(-1.35, 1.05, 0.94, 2.7, 0.27, 0.14, c, 'platformStone'),
    ...Array.from({ length: 10 }, (_, i) =>
      box(-1.23 + i * 0.26, 1.12, 0.27, 0.12, 0.12, 0.67, c, 'platformStone'),
    ),
    ...[-1, 1].map((s) =>
      box(s * 1.25 - 0.06, 0, 0.05, 0.12, 1.15, 1.03, c, 'platformStone'),
    ),
  ];
}
