import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { passageSteps } from './s10-passage';
import { tenTenderBase, type S4 } from '../shared/s3-geometry';

const sides = [-1, 1];
export function tenTenderFrame({ rear, tenderAxles }: typeof S4) {
  const [a, b, d, e] = tenderAxles,
    span = -2.81 - rear,
    deck = tenTenderBase - 0.065;
  return g3Part(
    'tender-frame',
    [
      ...axles(tenderAxles, 0.5, 1.12),
      box(rear, -1.34, deck, span, 2.68, 0.065, c.red),
      box(-2.81, -0.92, 0.94, 0.63, 1.84, 0.185, c.red),
      box(-2.36, -0.14, 0.92, 0.39, 0.28, 0.12, c.black),
      ...sides.flatMap((s) => [
        box(rear, s * 1.21 - 0.05, deck - 0.065, span, 0.1, 0.065, c.darkRed),
        ...passageSteps(s),
        ...truss(a, b, s),
        ...truss(d, e, s),
        ...toolChest((d + e) / 2, s),
      ]),
      ...reservoir((b + d) / 2),
    ],
    'tender',
  );
}
function truss(a: number, b: number, s: number) {
  const mid = (a + b) / 2,
    y = s * 1.055;
  const at = (x: number, z: number) => p(x, y, z);
  return [
    box(mid - 0.35, y - 0.065, 0.754, 0.7, 0.13, 0.057, c.red),
    box(mid - 0.36, y - 0.065, 0.244, 0.72, 0.13, 0.065, c.red),
    box(
      mid - 0.22,
      y - 0.09,
      0.81,
      0.44,
      0.18,
      tenTenderBase - 0.875,
      c.darkRed,
    ),
    ...sides.flatMap((d) => {
      const x = d < 0 ? a : b;
      return [
        tube(at(x, 0.66), at(mid + d * 0.32, 0.783), 0.035, c.red),
        tube(at(x, 0.66), at(mid + d * 0.32, 0.276), 0.033, c.red),
        tube(at(x, 0.32), at(mid + d * 0.32, 0.276), 0.031, c.red),
        tube(at(mid + d * 0.32, 0.78), at(mid + d * 0.23, 0.28), 0.035, c.red),
        ...journal(x, s),
      ];
    }),
    ...springPack(mid, s),
  ];
}
function journal(x: number, s: number) {
  const y = s * 1.065;
  return [
    box(x - 0.147, y - 0.138, 0.345, 0.294, 0.276, 0.296, c.darkRed),
    box(x - 0.112, s * 1.215 - 0.028, 0.378, 0.224, 0.056, 0.195, c.red),
    ...[0.31, 0.602].map((z) =>
      box(x - 0.171, y - 0.165, z, 0.342, 0.33, 0.06, c.red),
    ),
    tube(p(x, s * 1.24, 0.49), p(x, s * 1.27, 0.49), 0.071, c.red),
  ];
}
function springPack(x: number, s: number) {
  const y = s * 1.055;
  return [
    ...[0.313, 0.672].map((z) =>
      box(x - 0.216, y - 0.103, z, 0.432, 0.206, 0.078, c.darkRed),
    ),
    ...sides.flatMap((d) => {
      const at = (z: number) => p(x + d * 0.093, y, z);
      return [
        tube(at(0.39), at(0.68), 0.077, c.darkRed),
        ...[0.403, 0.49, 0.577].map((z) =>
          tube(at(z), at(z + 0.056), 0.096, c.red),
        ),
      ];
    }),
  ];
}
function toolChest(x: number, s: number) {
  const y = s * 1.272;
  return [
    box(x - 0.535, y - 0.121, 0.817, 1.07, 0.242, 0.31, c.red),
    box(x - 0.555, y - 0.134, 1.088, 1.11, 0.268, 0.044, c.darkRed),
    ...[-0.42, 0, 0.42].map((d) =>
      box(
        x + d - 0.023,
        s * 1.401 - 0.012,
        0.832,
        0.046,
        0.024,
        0.064,
        c.darkRed,
      ),
    ),
  ];
}
function reservoir(x: number) {
  return [
    tube(p(x, -0.96, 0.921), p(x, 0.96, 0.921), 0.145, c.red),
    ...sides.flatMap((s) => [
      tube(p(x, s * 0.95, 0.921), p(x, s * 1.01, 0.921), 0.112, c.darkRed),
      tube(p(x, s * 1.01, 0.921), p(x, s * 1.045, 0.921), 0.071, c.red),
      tube(p(x, s * 0.95, 0.775), p(x, s * 0.95, 0.721), 0.032, c.darkRed),
      tube(p(x, s * 0.89, 0.765), p(x - 0.34, s * 0.89, 1.136), 0.026, c.red),
      tube(p(x, s * 0.89, 0.765), p(x + 0.31, s * 0.89, 1.136), 0.026, c.red),
    ]),
  ];
}
