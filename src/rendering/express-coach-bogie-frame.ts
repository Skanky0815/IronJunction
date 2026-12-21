import { box, surface, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { EXPRESS as E } from './express-coach-spec';
export function expressBogieFrame(side: number, base: number) {
  const y = side * 1.06,
    axle = base / 2;
  return [
    box(-axle - 0.22, y - 0.065, 1, base + 0.44, 0.13, 0.14, E.black),
    ...cradle(y, axle),
    ...[-1, 1].flatMap((a) => axleHousing(a * axle, y, side)),
    ...[-0.45, 0.45].flatMap((x) => coil(x, y)),
    ...[-0.45, 0.45].flatMap((x) => [
      box(x - 0.135, y - 0.13, 0.43, 0.27, 0.26, 0.055, 0x383e38),
      box(x - 0.135, y - 0.13, 0.94, 0.27, 0.26, 0.065, 0x383e38),
    ]),
    box(-0.31, y - 0.035, 0.45, 0.62, 0.07, 0.55, E.black),
  ];
}
function cradle(y: number, axle: number) {
  const path = [
    [-axle - 0.21, 0.92],
    [-axle - 0.1, 1.04],
    [-axle + 0.12, 1.04],
    [-0.74, 0.56],
    [-0.63, 0.43],
    [-0.5, 0.395],
    [0.5, 0.395],
    [0.63, 0.43],
    [0.74, 0.56],
    [axle - 0.12, 1.04],
    [axle + 0.1, 1.04],
    [axle + 0.21, 0.92],
  ];
  return path.slice(1).flatMap(([x, z], i) => strip(path[i], [x, z], y));
}
function strip(a: number[], b: number[], y: number) {
  const p = (v: number[], d: number, h: number) => point(v[0], y + d, v[1] + h);
  const ring = [
    p(a, -0.07, -0.06),
    p(a, 0.07, -0.06),
    p(a, 0.07, 0.06),
    p(a, -0.07, 0.06),
  ];
  const end = [
    p(b, -0.07, -0.06),
    p(b, 0.07, -0.06),
    p(b, 0.07, 0.06),
    p(b, -0.07, 0.06),
  ];
  return ring.map((v, i) =>
    surface([v, end[i], end[(i + 1) % 4], ring[(i + 1) % 4]], 0x3c433e),
  );
}
export function axleHousing(x: number, y: number, side: number) {
  const face = y + side * 0.16;
  return [
    box(x - 0.245, y - 0.1, 0.33, 0.49, 0.2, 0.08, 0x434a43),
    ...[-1, 1].map((s) =>
      box(x + s * 0.205 - 0.035, y - 0.095, 0.4, 0.07, 0.19, 0.48, E.black),
    ),
    box(x - 0.17, y - 0.12, 0.4, 0.34, 0.24, 0.3, 0x2d342f),
    box(x - 0.145, face - 0.035, 0.46, 0.29, 0.07, 0.19, 0x4c534b),
    box(x - 0.15, y - 0.13, 0.7, 0.3, 0.26, 0.06, 0x454d44),
    ...[-0.105, 0.105].flatMap((dx) =>
      [0.47, 0.62].map((z) =>
        tube(
          point(x + dx, face, z),
          point(x + dx, face + side * 0.045, z),
          0.022,
          0x686f63,
        ),
      ),
    ),
  ];
}
function coil(x: number, y: number) {
  const ids = [0, 1, 3, 2];
  return Array.from({ length: 64 }, (_, i) =>
    ids.map((j, k) =>
      surface(
        [
          coilPoint(x, y, i, j),
          coilPoint(x, y, i + 1, j),
          coilPoint(x, y, i + 1, ids[(k + 1) % 4]),
          coilPoint(x, y, i, ids[(k + 1) % 4]),
        ],
        0x41493f,
      ),
    ),
  ).flat();
}
function coilPoint(x: number, y: number, i: number, corner: number) {
  const angle = (i * Math.PI) / 4;
  const radius = 0.095 + (corner % 2 ? 0.018 : -0.018);
  return point(
    x + radius * Math.cos(angle),
    y + radius * Math.sin(angle),
    0.49 + i * (0.44 / 64) + (corner < 2 ? -0.018 : 0.018),
  );
}
