import { panelFrame } from './prussian-panel';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { G3 as c, g3Part } from './g3-spec';

export const cabDrop = 0.16;
const sill = 2.35 - cabDrop,
  head = 3.08 - cabDrop,
  width = 0.36;
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
function windowCorners(x: number, s: number, openRear = false) {
  const y = s * 1.35;
  return corners
    .map(([dx, dz], i) => {
      const arc = Array.from({ length: 5 }, (_, k) => {
        const a = Math.PI + ((i + k / 4) * Math.PI) / 2;
        return point(
          x + width / 2 + dx * 0.095 + 0.085 * Math.cos(a),
          y,
          (sill + head) / 2 + dz * 0.28 + 0.085 * Math.sin(a),
        );
      });
      const corner = point(x + (dx > 0 ? width : 0), y, dz > 0 ? head : sill);
      const points = [corner, ...arc];
      return surface(s < 0 ? points.reverse() : points, c.green);
    })
    .filter((_, i) => !openRear || corners[i][0] > 0);
}

function frontGlass(s: number) {
  const z = 2.77 - cabDrop;
  return [
    {
      ...box(-0.09, s * 1.33 - 0.005, sill, width, 0.01, head - sill, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    tube(point(-0.09, s * 1.361, z), point(0.27, s * 1.361, z), 0.014, c.green),
  ];
}

function side(s: number, passenger: boolean) {
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, s * 1.33 - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-side:' + s, [
    ...panelFrame(-0.93, 0.336, s * 1.355, 1.33, sill - 0.1),
    wall(-1.04, 1.486, 1.23, sill - 1.23),
    wall(-1.04, 1.486, head, 3.49 - cabDrop - head),
    ...(passenger ? [] : [wall(-1.04, 0.24, sill, head - sill)]),
    wall(-0.44, 0.35, sill, head - sill),
    wall(0.27, 0.176, sill, head - sill),
    ...windowCorners(-0.8, s, passenger),
    ...windowCorners(-0.09, s),
    ...frontGlass(s),
    ...[-1.01, 0.41].flatMap((x) =>
      Array.from({ length: 6 }, (_, i) =>
        tube(
          point(x, s * 1.35, 1.32 + i * 0.13),
          point(x, s * 1.363, 1.32 + i * 0.13),
          0.015,
          c.greenLight,
        ),
      ),
    ),
  ]);
}

export function cabSides(passenger = false) {
  return [
    side(-1, passenger),
    side(1, passenger),
    g3Part('whistle', [
      tube(
        point(0.56, 0.2, 2.6),
        point(0.56, 0.2, 3.74 - cabDrop),
        0.03,
        c.brass,
      ),
      tube(
        point(0.56, 0.2, 3.52 - cabDrop),
        point(0.56, 0.2, 3.74 - cabDrop),
        0.06,
        c.brass,
      ),
    ]),
  ];
}
