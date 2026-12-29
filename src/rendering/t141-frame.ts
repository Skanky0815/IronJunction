import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { extrude } from './t11-tank-body';
import { cityOffsets } from '../shared/t11-geometry';

const { red, darkRed, black } = T11;
const sides = [-1, 1];
const beam = T11.frameFront + cityOffsets.t141.extension;
export function t141End() {
  return t11Part('front-apron', [
    box(4.62, -0.75, 1.55, beam + 0.08 - 4.62, 1.5, 0.07, black),
    box(beam - 0.08, -1.29, 1.18, 0.16, 2.58, 0.37, red),
    ...sides.flatMap((s) => [
      box(beam - 0.02, s * 0.99 - 0.1, 1.39, 0.32, 0.2, 0.06, black),
      box(5.58, s * 0.59 - 0.06, 1.12, 0.95, 0.12, 0.43, red),
      tube(
        p(beam + 0.11, s * 0.43, 1.04),
        p(beam + 0.2, s * 0.37, 0.52),
        0.035,
        black,
      ),
      tube(
        p(beam + 0.2, s * 0.37, 0.52),
        p(beam + 0.14, s * 0.2, 0.44),
        0.035,
        black,
      ),
      ...frontTank(s),
      ...handrails(s),
    ]),
  ]);
}
function frontTank(s: number) {
  const at = (y: number) => p(6.01, s * y, 0.56);
  return [
    tube(at(0.29), at(1.09), 0.24, darkRed),
    tube(at(1.09), at(1.14), 0.225, red),
    tube(at(1.14), at(1.18), 0.17, red),
    box(5.95, s * 0.94 - 0.04, 0.77, 0.12, 0.08, 0.72, darkRed),
  ];
}
function handrails(s: number) {
  const y = s * 1.19;
  const at = (x: number, z: number) => p(x, y, z);
  return [
    tube(at(5.96, 1.61), at(5.96, 1.99), 0.018, black),
    tube(at(5.96, 1.99), at(6.13, 1.99), 0.018, black),
    tube(at(6.13, 1.99), at(6.13, 1.61), 0.018, black),
    tube(at(6.45, 1.61), at(6.45, 1.95), 0.018, black),
    tube(at(6.45, 1.95), at(6.57, 1.95), 0.018, black),
    tube(at(6.57, 1.95), at(6.57, 1.61), 0.018, black),
  ];
}
export function t141Reservoirs() {
  return [
    box(-6.54, -1.26, 1.01, 1.41, 2.52, 0.45, red),
    ...[-5.97, -5.43].flatMap((x) => [
      tube(p(x, -1.22, 0.54), p(x, 1.22, 0.54), 0.246, darkRed),
      ...sides.flatMap((s) => [
        tube(p(x, s * 1.215, 0.54), p(x, s * 1.245, 0.54), 0.208, red),
        box(x - 0.042, s * 0.93 - 0.04, 0.75, 0.084, 0.08, 0.3, darkRed),
      ]),
    ]),
  ];
}
function frontSweep(s: number, y: number) {
  const strip = (offset: number, w: number, t: number, c: number) => [
    ...extrude(
      [
        [4.62, 2.01],
        [4.62, 1.76 - t],
        [4.65, 1.68 - t],
        [4.71, 1.63 - t],
        [4.78, 1.62 - t],
        [4.78, 1.62],
        [4.72, 1.65],
        [4.7, 1.72],
        [4.7, 2.01],
      ],
      offset,
      w,
      c,
    ),
    box(4.78, offset, 1.62 - t, beam + 0.08 - 4.78, w, t, c),
  ];
  return [
    ...strip(y, 0.58, 0.06, black),
    ...strip(s * 1.331 - 0.014, 0.028, 0.09, red),
  ];
}
export function t141Board(s: number) {
  const y = s * 1.04 - 0.29;
  return t11Part('running-board:' + s, [
    box(-beam, y, 1.56, beam + 3.19, 0.58, 0.06, black),
    box(-beam, s * 1.331 - 0.014, 1.53, beam + 3.19, 0.028, 0.09, red),
    box(3.12, y, 1.95, 1.53, 0.58, 0.06, black),
    box(3.12, s * 1.331 - 0.014, 1.92, 1.53, 0.028, 0.09, red),
    box(3.12, y, 1.62, 0.07, 0.58, 0.33, black),
    box(3.12, s * 1.331 - 0.014, 1.62, 0.028, 0.028, 0.32, red),
    ...frontSweep(s, y),
    box(3.61, s * 1.03 - 0.25, 1.84, 0.79, 0.5, 0.11, black),
    ...[0.48, 0.91, 1.34].map((z) =>
      box(-4.59, s * 1.49 - 0.018, z, 0.78, 0.036, 0.046, black),
    ),
  ]);
}
