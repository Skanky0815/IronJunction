import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
const BLACK = 0x30372f;
const UPPER = [
  [-1.12, 0.63],
  [-0.43, 1.02],
  [0.43, 1.02],
  [1.12, 0.63],
];
const LOWER = [
  [-1.12, 0.5],
  [-0.36, 0.28],
  [0.36, 0.28],
  [1.12, 0.5],
];
export function ssmlBogieFrame() {
  return [
    ...[-1, 1].flatMap(sideFrame),
    ...bolster(),
    ...[-1, 1].map((x) => box(x - 0.065, -0.98, 0.79, 0.13, 1.96, 0.1, BLACK)),
    tube(point(0, 0, 1.02), point(0, 0, 1.25), 0.16, BLACK),
  ];
}
function sideFrame(side: number) {
  const y = side * 1.04;
  return [
    ...[UPPER, LOWER].flatMap((path) =>
      path.slice(1).flatMap((p, i) => profile(path[i], p, y)),
    ),
    ...[-1, 1].flatMap((x) => journal(x, side)),
    box(-0.37, y - 0.105, 0.28, 0.74, 0.21, 0.07, BLACK),
    ...[-0.32, 0.32].map((x) =>
      box(x - 0.0375, y - 0.075, 0.35, 0.075, 0.15, 0.67, BLACK),
    ),
    ...leafPack(y),
    box(-0.075, y - 0.095, 0.46, 0.15, 0.19, 0.18, BLACK),
    ...frameRivets(y),
  ];
}
function bolster() {
  return [
    box(-0.2, -1.1, 0.9, 0.4, 2.2, 0.12, BLACK),
    ...[-1, 1].map((side) =>
      box(-0.2, side * 0.97 - 0.09, 0.6, 0.4, 0.18, 0.3, BLACK),
    ),
    ...[-0.2, 0.14].flatMap(bolsterWeb),
    box(-0.29, -0.42, 1.02, 0.58, 0.84, 0.04, 0x40473c),
  ];
}
function bolsterWeb(x: number) {
  return [
    box(x, -0.78, 0.84, 0.06, 1.56, 0.06, BLACK),
    box(x, -0.96, 0.6, 0.06, 1.92, 0.1, BLACK),
    ...[-0.78, -0.29, 0.21, 0.72].map((y) =>
      box(x, y, 0.7, 0.06, 0.06, 0.14, BLACK),
    ),
  ];
}
function frameRivets(y: number) {
  const side = Math.sign(y),
    outer = y + side * 0.07;
  return [-0.92, -0.72, -0.5, 0.5, 0.72, 0.92].map((x) => {
    const z = 1.02 - (Math.max(0, Math.abs(x) - 0.43) / 0.69) * 0.39;
    return tube(
      point(x, outer, z),
      point(x, outer + side * 0.02, z),
      0.018,
      0x525b4c,
    );
  });
}
function journal(x: number, side: number) {
  const y = side * 1.04,
    outer = y + side * 0.145;
  return [
    ...[-0.215, 0.215].map((dx) =>
      box(x + dx - 0.035, y - 0.075, 0.3, 0.07, 0.15, 0.53, BLACK),
    ),
    box(x - 0.245, y - 0.095, 0.77, 0.49, 0.19, 0.085, BLACK),
    box(x - 0.245, y - 0.095, 0.3, 0.49, 0.19, 0.06, BLACK),
    box(x - 0.17, y - 0.12, 0.335, 0.34, 0.24, 0.27, BLACK),
    tube(
      point(x, outer - side * 0.03, 0.47),
      point(x, outer + side * 0.03, 0.47),
      0.135,
      0x495143,
    ),
    ...[-0.09, 0.09].flatMap((dx) =>
      [0.4, 0.54].map((z) =>
        tube(
          point(x + dx, outer, z),
          point(x + dx, outer + side * 0.035, z),
          0.018,
          0x697263,
        ),
      ),
    ),
  ];
}
function profile(
  a: number[],
  b: number[],
  y: number,
  h = 0.055,
  width = 0.065,
  color = BLACK,
) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  const start = profileSection(a, dx / length, dz / length, y, h, width),
    end = profileSection(b, dx / length, dz / length, y, h, width),
    indices = [0, 1, 3, 2];
  return [
    surface(
      indices.map((i) => start[i]),
      color,
    ),
    surface(
      indices.toReversed().map((i) => end[i]),
      color,
    ),
    ...indices.map((i, j) => {
      const next = indices[(j + 1) % 4];
      return surface([start[i], end[i], end[next], start[next]], color);
    }),
  ];
}
function leafPack(y: number) {
  return Array.from({ length: 7 }, (_, layer) => leaf(y, layer)).flat();
}
function leaf(y: number, layer: number) {
  const half = 0.34 - layer * 0.024;
  return Array.from({ length: 6 }, (_, i) => {
    const x = -half + (i * half) / 3,
      next = x + half / 3;
    const z = (at: number) => 0.5 + at * at * 0.32 - layer * 0.024;
    return profile(
      [x, z(x)],
      [next, z(next)],
      y,
      0.009,
      0.075,
      layer % 2 ? 0x4d5548 : 0x3e473b,
    );
  }).flat();
}

function profileSection(
  p: number[],
  dx: number,
  dz: number,
  y: number,
  h: number,
  width: number,
) {
  return [-1, 1].flatMap((d) =>
    [-1, 1].map((s) =>
      point(p[0] - dz * s * h, y + d * width, p[1] + dx * s * h),
    ),
  );
}
