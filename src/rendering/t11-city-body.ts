import { cityLayouts } from './t11-layout';
import { tankBorder } from './t12-lining';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { extrude } from './t11-tank-body';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

export function cityTank(side: number, hot: boolean) {
  const y = side > 0 ? 0.57 : -1.24,
    rear = hot ? cityLayouts.t12.cabFront : -1.89;
  const top = hot ? 2.74 : 2.79,
    front = hot ? cityLayouts.t12.tankFront : 2.04;
  const floor = hot ? 1.56 : 1.955;
  return t11Part('water-tank:' + side, [
    ...tankShell([rear, front, top, floor, y, hot ? 0.3 : 1.03]),
    ...[rear + 0.07, -0.97, 0.1, 1.03, front - 0.07].flatMap((x) =>
      Array.from({ length: 5 }, (_, i) => {
        const z = 2.025 + i * 0.125;
        return tube(
          point(x, side * 1.235, z),
          point(x, side * 1.25, z),
          0.012,
          T11.greenLight,
        );
      }),
    ),
    ...(hot ? linedTank(side) : []),
  ]);
}
export function tankShell(dimensions: number[]) {
  const [rear, front, top, floor, y, bend] = dimensions;
  return [
    ...extrude(
      [
        [rear, floor],
        [front, floor],
        [front, top - 0.165],
        [bend, top],
        [rear, top],
      ],
      y,
      0.67,
      T11.green,
    ),
    box(rear, y - 0.015, top, bend - rear, 0.7, 0.035, T11.green),
    ...extrude(
      [
        [bend, top],
        [front + 0.02, top - 0.165],
        [front + 0.02, top - 0.13],
        [bend, top + 0.035],
      ],
      y - 0.015,
      0.7,
      T11.green,
    ),
  ];
}
function linedTank(side: number) {
  return [
    ...tankBorder(side),
    ...[0.18, 0.92].map((x) =>
      surface(
        Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8;
          return point(
            x + 0.15 * Math.cos(a) + (i < 4 || i >= 12 ? 0.15 : -0.15),
            1.249 * side,
            1.775 + 0.115 * Math.sin(a),
          );
        }),
        T11.black,
      ),
    ),
  ];
}
export function twinWindows(side: number, hot: boolean) {
  const y = side * 1.235;
  const wall = (x: number, z: number, w: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, T11.green);
  return t11Part('cab-side:' + side, [
    hot ? wall(-4.085, 1.56, 0.375, 2.09) : wall(-3.935, 1.56, 0.225, 2.09),
    wall(-2.99, 1.56, 1.11, 1.22),
    wall(-3.71, 3.47, 1.83, 0.18),
    wall(-2.99, 2.78, 0.075, 0.69),
    wall(-2.54, 2.78, 0.15, 0.69),
    wall(-2.015, 2.78, 0.135, 0.69),
    ...roundedWindow(-2.39, y),
    ...(hot ? [] : roundedWindow(-2.915, y)),
    ...[-3.73, -2.97].map((x) =>
      tube(
        point(x, side * 1.3, 1.56),
        point(x, side * 1.3, 2.82),
        0.02,
        T11.green,
      ),
    ),
  ]);
}
export function roundedWindow(x: number, y: number, bottom = 2.78, top = 3.47) {
  const corners = [
    [x + 0.275, top - 0.1],
    [x + 0.1, top - 0.1],
    [x + 0.1, bottom + 0.1],
    [x + 0.275, bottom + 0.1],
  ];
  return [
    {
      ...box(x, y - 0.012, bottom, 0.375, 0.024, top - bottom, T11.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    ...corners.flatMap(([a, b], i) => {
      const p = (j: number) =>
        point(
          a + 0.1 * Math.cos(((i + j) * Math.PI) / 2),
          y + 0.036 * Math.sign(y),
          b + 0.1 * Math.sin(((i + j) * Math.PI) / 2),
        );
      const corner = point(
        a + (i === 0 || i === 3 ? 0.1 : -0.1),
        p(0).y,
        b + (i < 2 ? 0.1 : -0.1),
      );
      return [surface([corner, p(0), p(0.5), p(1)], T11.green)];
    }),
  ];
}
