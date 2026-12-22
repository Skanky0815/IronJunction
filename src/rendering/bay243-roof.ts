import { BAY243 as B } from '../shared/bay243';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { brakeCabGlass } from './brake-cab-interior';
import { green, trim, iron, sides, part } from './bay243-body';

const main = (y: number) => B.roof - 0.18 * (y / 1.33) ** 2;
const cap = (y: number) => B.lookout - 0.105 * (y / 0.96) ** 2;
function roofSpans(a: number, b: number, opening: boolean) {
  return opening
    ? [
        [a, -3.56],
        [-2.057, b],
      ]
    : [[a, b]];
}
function arc(
  a: number,
  b: number,
  w: number,
  height: typeof main,
  base: number,
) {
  const p = (x: number, y: number, d = 0) => point(x, y, height(y) + d);
  return Array.from({ length: 16 }, (_, i) => {
    const u = (w * (i - 8)) / 8,
      v = (w * (i - 7)) / 8;
    const open = height === main && Math.max(Math.abs(u), Math.abs(v)) < 0.92;
    return [
      ...roofSpans(a, b, open).map(([l, r]) =>
        surface([p(l, u), p(r, u), p(r, v), p(l, v)], 0x828781, 'wagonRoof'),
      ),
      ...[a, b].map((x) =>
        surface([p(x, u), p(x, v), p(x, v, -0.052), p(x, u, -0.052)], iron),
      ),
      ...[a + 0.086, b - 0.086].map((x) =>
        surface(
          [p(x, u), p(x, v), point(x, v, base), point(x, u, base)],
          green,
          'coachPaint',
        ),
      ),
    ];
  }).flat();
}
function clerestory(s: number) {
  const y = s * 0.945;
  return [
    box(-3.59, y - 0.033, 3.456, 1.56, 0.066, 0.052, green),
    ...[-3.59, -3.1, -2.61, -2.12].map((x) =>
      box(x, y - 0.034, 3.5, 0.084, 0.068, 0.46, trim),
    ),
    ...[3.505, 3.906].map((z) =>
      box(-3.6, y - 0.041, z, 1.58, 0.082, 0.054, green, 'coachPaint'),
    ),
    ...[-3.506, -3.016, -2.526].flatMap((x) =>
      brakeCabGlass(point(x, y, 3.55), 0.406, 0.37, 'y'),
    ),
  ];
}
function front(x: number) {
  return [
    ...[-0.945, -0.337, 0.271, 0.879].map((y) =>
      box(x - 0.035, y, 3.53, 0.07, 0.066, 0.443, trim),
    ),
    ...[3.55, 3.905].map((z) =>
      box(x - 0.041, -0.94, z, 0.082, 1.88, 0.06, green),
    ),
    ...[-0.879, -0.271, 0.337].flatMap((y) =>
      brakeCabGlass(point(x, y, 3.61), 0.542, 0.295, 'x'),
    ),
  ];
}
function vent(x: number, y: number, z: number, round: boolean) {
  const pipe = (a: number, b: number, r: number, c = iron) =>
    tube(point(x, y, z + a), point(x, y, z + b), r, c);
  return [
    pipe(-0.02, 0.048, 0.127),
    pipe(0.045, 0.214, 0.057),
    ...(round
      ? [
          pipe(0.092, 0.2, 0.107, 0x535b51),
          pipe(0.12, 0.148, 0.127),
          pipe(0.2, 0.238, 0.078),
        ]
      : [pipe(0.061, 0.133, 0.094), pipe(0.21, 0.241, 0.09)]),
    pipe(0.237, 0.271, 0.02),
  ];
}
export function bay243Roof(): Part[] {
  return [
    part('roof', [
      ...arc(-3.7, 3.7, 1.43, main, 3.36),
      ...sides.map((s) =>
        box(-3.7, 1.43 * s - 0.021, 3.305, 7.4, 0.042, 0.065, iron),
      ),
    ]),
    part('lookout', [
      ...sides.flatMap(clerestory),
      ...front(-3.56),
      ...front(-2.057),
    ]),
    part('lookout-roof', [
      ...arc(-3.704, -1.936, 1.055, cap, 3.903),
      ...sides.map((s) =>
        box(-3.704, s * 1.055 - 0.021, 3.893, 1.768, 0.042, 0.06, iron),
      ),
    ]),
    part('vents', [
      ...vent(-2.78, 0, B.lookout, true),
      ...vent(-1.72, 0, B.roof, false),
      ...vent(1.05, 0, B.roof, false),
      ...vent(1.8, 0, B.roof, true),
      ...vent(3.18, 0, B.roof, true),
    ]),
    stove(),
  ];
}

function stove() {
  return part('stove', [
    tube(point(-2.15, 0.49, 3.95), point(-2.15, 0.49, 4.34), 0.064, iron),
    tube(point(-2.15, 0.49, 4.26), point(-2.15, 0.49, 4.36), 0.103, iron),
    tube(point(-2.15, 0.49, 4.36), point(-2.15, 0.49, 4.39), 0.136, trim),
  ]);
}
