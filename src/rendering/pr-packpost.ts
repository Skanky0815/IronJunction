import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { pane } from './bay-express';
import { sideWallWithOpening } from './wagon-glass';
import { prLocal } from '../shared/pr-local';

const iron = 0x242526,
  brass = 0xc49b54,
  wood = 0x815b38;
const { half, length } = prLocal.prPPost86;
const rear = length / 2 - 0.73;
export const postPaint = (x: number) => (x < 0 ? 0x545848 : 0x944f41);
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: 'local:post:' + id,
  parent: 'local',
  origin: p(),
  shapes,
});
function section(s: number, from: number, to: number, windows: number[]) {
  const color = postPaint(from);
  return [
    ...sideWallWithOpening(
      {
        at: s * 1.51 - 0.04,
        depth: 0.08,
        from,
        to,
        bottom: 1.13,
        top: 3.155,
        color,
        material: 'coachPaint',
      },
      windows.map((x) => ({
        from: x - 0.25,
        to: x + 0.25,
        bottom: 2.08,
        top: 2.96,
      })),
    ),
    ...windows.flatMap((x) => [
      ...pane(x, 0.5, s * 1.55, 2.08, 2.96, false, brass),
      ...[-0.1, 0.1].map((d) =>
        box(x + d - 0.009, s * 1.556 - 0.009, 2.1, 0.018, 0.018, 0.82, iron),
      ),
    ]),
  ];
}
function leaf(s: number, x: number, d: number): Part {
  const hinge = x + d * 0.66;
  const y = s * 1.51;
  const u = -d * 0.33;
  const shapes = [
    ...leafPanel(u, x),
    ...pane(u, 0.5, s * 0.04, 2.08, 2.96, false, brass),
    ...[-0.1, 0.1].map((a) =>
      box(u + a - 0.009, s * 0.046 - 0.009, 2.1, 0.018, 0.018, 0.82, iron),
    ),
    ...[-0.31, 0.31].map((a) =>
      box(u + a - 0.016, s * 0.058 - 0.016, 1.16, 0.032, 0.032, 1.88, iron),
    ),
    ...[1.16, 2.03, 3.005].map((z) =>
      box(u - 0.328, s * 0.058 - 0.016, z, 0.656, 0.032, 0.035, iron),
    ),
    box(-d * 0.575 - 0.018, s * 0.093 - 0.032, 1.71, 0.036, 0.064, 0.21, brass),
  ];
  return {
    ...part('leaf', shapes),
    origin: p(hinge, y),
    id: 'local:freight:' + s + ':' + d + ':' + x,
  };
}
function footboard(s: number, x: number) {
  return [
    box(x - 0.715, s * 1.51 - 0.156, 0.901, 1.43, 0.312, 0.052, iron),
    ...[-0.55, 0.55].map((d) =>
      box(x + d - 0.026, s * 1.38 - 0.1, 0.95, 0.052, 0.2, 0.21, iron),
    ),
  ];
}
function wall(s: number) {
  return part('wall:' + s, [
    ...section(s, -rear, -3.38, [-3.72]),
    ...section(s, -2.06, 0, []),
    ...section(s, 0, 1.05, []),
    ...section(s, 2.37, half, s < 0 ? [2.98] : []),
    ...[-2.72, 1.71].flatMap((x) => [
      ...footboard(s, x),
      box(x - 0.66, s * 1.51 - 0.04, 3.035, 1.32, 0.08, 0.12, postPaint(x)),
    ]),
    ...[-rear + 0.03, -4.06, -1.23, 0, half - 0.03].map((x) =>
      box(x - 0.016, s * 1.56 - 0.014, 1.14, 0.032, 0.028, 2, iron),
    ),
    ...[1.14, 3.1].map((z) =>
      box(-rear, s * 1.56 - 0.02, z, rear + half, 0.04, 0.048, iron),
    ),
    box(0.19, s * 1.581 - 0.029, 1.53, 0.54, 0.058, 0.26, 0x6d3329),
    box(0.23, s * 1.616 - 0.015, 1.7, 0.46, 0.03, 0.047, brass),
    box(-1.885, s * 1.565 - 0.015, 1.67, 0.59, 0.03, 0.23, 0xe3dcc9),
  ]);
}
function ladder() {
  const x = -rear - 0.255;
  return part('end', [
    box(-rear, -1.47, 1.14, 0.08, 2.94, 2, postPaint(-1), 'coachPaint'),
    ...[0.63, 1.08].flatMap((y) => [
      tube(p(x, y, 1.16), p(x, y, 3.72), 0.023, iron),
      ...[1.26, 2.74].map((z) => tube(p(x, y, z), p(-rear, y, z), 0.02, iron)),
      tube(p(x, y, 3.72), p(-rear + 0.12, y, 3.72), 0.022, iron),
      tube(
        p(-rear + 0.12, y, 3.72),
        p(-rear + 0.12, y, 3.55 - 0.158 * y * y),
        0.022,
        iron,
      ),
    ]),
    ...Array.from({ length: 9 }, (_, i) =>
      tube(
        p(x, 0.63, 1.26 + i * 0.27),
        p(x, 1.08, 1.26 + i * 0.27),
        0.018,
        iron,
      ),
    ),
  ]);
}
function sortingRoom() {
  return part('inside', [
    box(-rear, -1.47, 1.19, rear + half, 2.94, 0.035, wood, 'timber'),
    ...[-1, 1].map((s) =>
      box(-0.035, s > 0 ? 0.36 : -1.47, 1.22, 0.07, 1.11, 1.9, wood, 'timber'),
    ),
    box(0.08, -1.44, 1.23, 0.85, 0.5, 0.78, wood, 'timber'),
    ...[2, 2.25, 2.5, 2.75, 3].map((z) =>
      box(0.08, -1.44, z, 0.85, 0.39, 0.032, wood),
    ),
    ...[0.08, 0.36, 0.64, 0.9].map((x) =>
      box(x, -1.44, 2, 0.03, 0.39, 1, wood),
    ),
  ]);
}
export function packPostBody(loaded: boolean) {
  const parcels = part(
    'cargo',
    [-3.94, -1.75, -1.04, 1.14, 2.21].map((x) =>
      box(x, 0.47, 1.225, 0.62, 0.82, 0.44, 0x69492d, 'timber'),
    ),
  );
  return [
    wall(-1),
    wall(1),
    ladder(),
    sortingRoom(),
    ...[-1, 1].flatMap((s) =>
      [-2.72, 1.71].flatMap((x) => [-1, 1].map((d) => leaf(s, x, d))),
    ),
    ...(loaded ? [{ ...parcels, id: 'local:parcels:post' }] : []),
  ];
}
export function postRail() {
  return [-1, 1].flatMap((s) => [
    tube(p(-4.38, s * 0.5, 4.14), p(3.55, s * 0.5, 4.14), 0.017, iron),
    ...Array.from({ length: 9 }, (_, i) =>
      tube(
        p(i * 0.99 - 4.38, s * 0.5, 3.81),
        p(i * 0.99 - 4.38, s * 0.5, 4.14),
        0.014,
        iron,
      ),
    ),
    box(2.34, s * 0.19 - 0.19, 3.84, 0.5, 0.38, 0.29, postPaint(1)),
    box(2.3, s * 0.21 - 0.21, 4.13, 0.58, 0.42, 0.04, iron),
  ]);
}

function leafPanel(u: number, x: number) {
  return sideWallWithOpening(
    {
      from: u - 0.328,
      to: u + 0.328,
      at: -0.04,
      depth: 0.08,
      bottom: 1.16,
      top: 3.035,
      color: postPaint(x),
      material: 'coachPaint',
    },
    { from: u - 0.25, to: u + 0.25, bottom: 2.08, top: 2.96 },
  );
}
