import { localDeck } from '../shared/shunter-platforms';
import {
  BRAKEMAN_STAND,
  BRAKEMAN_CONTROL,
  BRAKEMAN_EYE,
} from './brake-cab-interior';
import {
  numberX,
  bayRadius,
  prCompartments,
  type CompartmentKey,
} from '../shared/pr-local';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { pane, bayGreen } from './bay-express';
import { localInterior } from './bay-local-interior';

const iron = 0x232527,
  brass = 0xd7a557;
const sides = [-1, 1];
function part(id: string, shapes: Part['shapes'], origin = p()): Part {
  return { id: 'local:' + id, parent: 'local', shapes, origin };
}
function door(s: number, x: number, i: number) {
  const panel = (a: number, z: number, w: number, h: number) =>
    box(a, -0.04, z, w, 0.08, h, bayGreen, 'coachPaint');
  return part(
    'gate:-1:' + s + ':' + i,
    [
      panel(0, 1.205, 0.7, 0.875),
      panel(0, 3, 0.7, 0.09),
      ...[0, 0.62].map((a) => panel(a, 2.08, 0.08, 0.92)),
      ...pane(0.35, 0.54, s * 0.04, 2.08, 3, false, brass),
      box(0, s * 0.05 - 0.015, 2.025, 0.7, 0.03, 0.044, iron),
      box(0.5, s * 0.078 - 0.025, 1.935, 0.14, 0.05, 0.033, brass),
      ...[0, 0.68].map((a) =>
        box(a, s * 0.05 - 0.013, 1.21, 0.02, 0.026, 1.88, iron),
      ),
    ],
    p(x - 0.35, s * 1.51),
  );
}
function flank(x: number, s: number, d: number, r: number) {
  const panel = (u: number, z: number, w: number, h: number) =>
    box(
      x + d * (u + w / 2) - w / 2,
      s * 1.51 - 0.04,
      z,
      w,
      0.08,
      h,
      bayGreen,
      'coachPaint',
    );
  return [
    panel(0.35, 1.205, r - 0.35, 0.875),
    panel(0.35, 3, r - 0.35, 0.09),
    panel(0.35, 2.08, 0.045, 0.92),
    panel(r - 0.232, 2.08, 0.232, 0.92),
    ...pane(
      x + (d * (r + 0.163)) / 2,
      r - 0.627,
      s * 1.55,
      2.08,
      3,
      false,
      brass,
    ),
    ...rail(x, s, d, r),
  ];
}
function rail(x: number, s: number, d: number, r: number) {
  return [
    box(
      x + (d * (r + 0.35)) / 2 - (r - 0.35) / 2,
      s * 1.56 - 0.014,
      2.025,
      r - 0.35,
      0.028,
      0.044,
      iron,
    ),
    tube(
      p(x + d * 0.396, s * 1.6, 1.45),
      p(x + d * 0.396, s * 1.6, 2.02),
      0.018,
      iron,
    ),
    ...[1.45, 2.02].map((z) =>
      tube(
        p(x + d * 0.396, s * 1.54, z),
        p(x + d * 0.396, s * 1.6, z),
        0.018,
        iron,
      ),
    ),
  ];
}
function boards(s: number, h: number, xs: number[]) {
  return [
    box(-h, s * 1.623 - 0.177, 0.655, 2 * h, 0.354, 0.06, iron),
    box(-h, s * 1.531 - 0.098, 0.942, 2 * h, 0.196, 0.054, iron),
    ...xs.flatMap((x) => [
      box(x - 0.032, s * 1.458 - 0.032, 0.6, 0.064, 0.064, 0.54, iron),
      box(x - 0.032, s * 1.56 - 0.15, 0.6, 0.064, 0.3, 0.055, iron),
    ]),
  ];
}
function side(v: CompartmentKey, s: number) {
  const { half: h, centers: xs } = prCompartments[v];
  const r = bayRadius(v);
  const sign = numberX(v);
  return part('wall:' + s, [
    ...xs.flatMap((x) => sides.flatMap((d) => flank(x, s, d, r))),
    ...washroomSide(xs, r, s),
    ...boards(s, h, xs),
    box(-h, s * 1.51 - 0.04, 3.09, 2 * h, 0.08, 0.065, iron),
    box(-h, s * 1.51 - 0.04, 1.13, 2 * h, 0.08, 0.075, iron),
    box(sign - 0.205, s * 1.562 - 0.014, 2.746, 0.41, 0.028, 0.218, brass),
    box(sign - 0.189, s * 1.582 - 0.008, 2.762, 0.378, 0.016, 0.186, iron),
    ...(v === 'oldC' ? [] : sides).map((d) =>
      box(
        d * (h - r + 0.55) - 0.119,
        s * 1.56 - 0.014,
        1.49,
        0.238,
        0.028,
        0.32,
        iron,
      ),
    ),
  ]);
}
function inside(v: CompartmentKey) {
  const { half: h, centers: xs } = prCompartments[v];
  return part(v + ':inside', [
    ...localInterior(v, h),
    ...xs.slice(1).flatMap((x, i) => divider(xs[i], x, bayRadius(v))),
  ]);
}
export function compartmentBody(v: CompartmentKey) {
  const { half: h, centers: xs } = prCompartments[v];
  return [
    inside(v),
    brake(h),
    ...sides.flatMap((s) => [
      part('end:' + s, [
        box(
          s * (h - 0.04) - 0.04,
          -1.47,
          1.13,
          0.08,
          2.94,
          2.025,
          bayGreen,
          'coachPaint',
        ),
      ]),
      side(v, s),
      ...xs.map((x, i) => door(s, x, i)),
    ]),
  ];
}
export function compartmentAnchors(
  v: CompartmentKey,
  a: Record<string, Vec3>,
  e: number,
) {
  const { length, half, centers } = prCompartments[v];
  a['shunter:' + e] = localDeck(v, e);
  for (const s of sides) {
    a['buffer:' + e + ':' + s] = p((e * length) / 2, s * 0.875, 1.04);
    a['tail:' + e + ':' + s] = p(e * half, s * 1.29, 2.1);
  }
  centers.forEach((x, i) => {
    a['boarding:' + i + ':' + e] = p(x, e * 1.51, 1.219);
    a['door:' + i + ':' + e] = p(x - 0.35, e * 1.51, 1.205);
    a['step:' + i + ':' + e] = p(x, e * 1.6, 0.715);
  });
}

function brake(h: number): Part {
  const x = h + 0.12,
    y = -1.24;
  return {
    ...part('hand-brake', [
      box(h, -1.45, 1.22, 0.47, 0.94, 0.06, iron),
      ...[-1.4, -0.56].map((u) =>
        tube(p(h, u, 1.14), p(h + 0.4, u, 1.23), 0.033, iron),
      ),
      tube(p(x, y, 1.28), p(x, y, 2.4), 0.034, iron),
      tube(p(x, y, 2.4), p(x, y + 0.21, 2.4), 0.023, iron),
      tube(p(x, y + 0.21, 2.4), p(x, y + 0.21, 2.55), 0.026, brass),
      tube(p(h, -0.57, 1.32), p(h + 0.41, -0.57, 2.17), 0.023, iron),
      tube(p(h + 0.41, -0.57, 2.17), p(h + 0.41, -1.4, 2.17), 0.023, iron),
      tube(p(h + 0.41, -1.4, 2.17), p(h + 0.41, -1.4, 1.28), 0.023, iron),
    ]),
    anchors: {
      [BRAKEMAN_STAND]: p(h + 0.235, -0.78, 1.28),
      [BRAKEMAN_EYE]: p(h + 0.235, -0.84, 2.9),
      [BRAKEMAN_CONTROL]: p(x, y + 0.21, 2.47),
    },
  };
}

function washroomSide(xs: number[], r: number, s: number) {
  const a = xs[1] + r,
    w = xs[2] - r - a;
  if (w < 0.1) return [];
  const y = s * 1.51 - 0.04;
  return [
    box(a, y, 1.205, w, 0.08, 1.16, bayGreen, 'coachPaint'),
    box(a, y, 2.935, w, 0.08, 0.155, bayGreen, 'coachPaint'),
    ...[a, a + w - 0.12].map((x) =>
      box(x, y, 2.365, 0.12, 0.08, 0.57, bayGreen, 'coachPaint'),
    ),
    ...pane(a + w / 2, w - 0.24, s * 1.55, 2.365, 2.935, true, brass),
  ];
}
function divider(left: number, right: number, r: number) {
  const w = right - left - 2 * r,
    x = (left + right) / 2;
  const wall = (u: number) =>
    box(u - 0.028, -1.47, 1.219, 0.056, 2.94, 1.91, 0x755136);
  if (w < 0.1) return [wall(x)];
  return [
    ...sides.flatMap((d) => [
      wall(x + (d * w) / 2),
      box(
        x + d * (w / 2 - 0.04) - 0.015,
        -0.31,
        1.22,
        0.03,
        0.62,
        1.76,
        0x986a42,
      ),
      box(x + d * (w / 2 - 0.07) - 0.02, 0.16, 2.07, 0.04, 0.11, 0.03, brass),
    ]),
    box(x - 0.21, -1.43, 1.22, 0.42, 0.49, 0.43, 0xcac1a3),
    box(x - 0.22, 1.18, 1.93, 0.44, 0.28, 0.14, 0xcac1a3),
  ];
}
