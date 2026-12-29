import { t141End, t141Board, t141Reservoirs } from './t141-frame';
import { t14End, cylinderCover, rearTank } from './t14-front';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { cityOffsets } from '../shared/t11-geometry';
import { wheelArch, wheelClearance } from './t11-wheel-arch';
import { extrude } from './t11-tank-body';
import { T11_MOTION } from './t11-kinematics';
import { T11_CROSSHEAD, t11CrossheadGuide } from './t11-crosshead';

const g = cityLayouts.t14;
const { black, red, darkRed } = T11;
const d = cityOffsets.t14;
const beam = T11.frameFront + d.extension;
const sides = [-1, 1];
export const t14Drive = {
  ...T11_MOTION,
  axles: g.axles,
  radius: g.radius,
  crankRadius: 0.33,
  pistonZ: 0.83,
  unionZ: 0.78,
  slideZ: 1.315,
  pivotX: 1.57,
  pivotZ: 1.25,
  connectingLength: 2.99,
  eccentricLength: 1.96,
  combinationLength: 1.27,
};
export const t14Guide = {
  ...T11_CROSSHEAD,
  rear: 1.96,
  front: 3.52,
  bottom: 0.99,
  top: 1.095,
  piston: 0.705,
  deck: 1.63,
};
export function t141Gear(
  rotation: number,
  moving: (side: number, rotation: number, key: 't141') => Part[],
) {
  return sides.flatMap((s) => [
    ...t14Gear(s, true).map(shiftDrive),
    ...moving(s, rotation, 't141'),
  ]);
}
export function t14Gear(s: number, long = false) {
  const y = s * 1.12;
  const at = (x: number, z = 0.83) => p(x, y, z);
  const { pivotX: x, pivotZ: z } = t14Drive;
  return [
    t11Part('cylinder:' + s, cylinderCover(s, long)),
    t11Part('piston-tail:' + s, [
      tube(at(4.47), at(4.63), 0.12, black),
      tube(at(4.6), at(5.43), 0.046, black),
    ]),
    t11Part('crosshead-guide:' + s, t11CrossheadGuide(s, t14Guide)),
    t11Part('motion-bracket:' + s, [
      tube(at(x, z), p(x, s * 1.26, z), 0.086, red),
      ...sides.map((a) => tube(at(x, z), at(x + a * 0.21, 1.65), 0.064, red)),
    ]),
  ];
}
function cheek(s: number, long: boolean) {
  const beam = T11.frameFront + (long ? cityOffsets.t141 : d).extension;
  const g = long ? cityLayouts.t141 : cityLayouts.t14;
  const y = s * 0.58 - 0.07;
  const a = g.trailingAxle,
    b = g.leadingAxle,
    r = wheelClearance;
  const panel = (start: number, end: number) =>
    box(start, y, 0.4, end - start, 0.14, 0.72, red);
  return [
    panel(-beam, a - r),
    panel(a + r, b - r),
    panel(b + r, beam - 0.08),
    ...[a, b].flatMap((x) => [
      ...wheelArch(y, x, 1.12),
      box(x - 0.13, y, 0.85, 0.26, 0.14, 0.27, darkRed),
    ]),
    box(-beam, y, 1.12, beam + 4.77, 0.14, 0.34, red),
    box(4.77, y, 1.12, 0.81, 0.14, 0.4, red),
    box(4.24, y, 1.46, 0.53, 0.14, 0.38, black),
    ...railGuards(s, long),
  ];
}
const boardPath = [
  [-beam, 1.56],
  [-2.52, 1.56],
  [-2.38, 1.59],
  [-2.24, 1.7],
  [-2.12, 1.72],
  [3.38, 1.72],
  [3.48, 1.88],
  [4.72, 1.88],
  [4.8, 1.82],
  [4.84, 1.65],
  [4.92, 1.58],
  [5.01, 1.57],
  [beam + 0.08, 1.57],
];
function board(s: number, long: boolean) {
  if (long) return t141Board(s);
  const path = boardPath;
  return t11Part(
    'running-board:' + s,
    path.slice(1).flatMap(([x, z], i) => {
      const [a, b] = path[i];
      const strip = (y: number, w: number, h: number, color: number) =>
        extrude(
          [
            [a, b - h],
            [x, z - h],
            [x, z],
            [a, b],
          ],
          y,
          w,
          color,
        );
      return [
        ...strip(s * 1.04 - 0.29, 0.58, 0.052, black),
        ...strip(s * 1.331 - 0.014, 0.028, 0.086, red),
      ];
    }),
  );
}
export const shiftDrive = (part: Part) =>
  mount(part, cityLayouts.t141.leadingAxle - g.leadingAxle);
function mount(part: Part, x: number) {
  return {
    ...part,
    origin: p(part.origin.x + x, part.origin.y, part.origin.z),
  };
}
export function t14Frame(
  buffer: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
  long = false,
) {
  const d = long ? cityOffsets.t141 : cityOffsets.t14;
  const g = long ? cityLayouts.t141 : cityLayouts.t14;
  const beam = T11.frameFront + d.extension;
  return [
    long ? t141End() : t14End(beam),
    t11Part('frame', [
      ...sides.flatMap((s) => cheek(s, long)),
      ...[g.trailingAxle, ...g.axles, g.leadingAxle].map((x) =>
        box(x - 0.06, -0.6, 1.12, 0.12, 1.2, 0.23, darkRed),
      ),
      box(-beam - 0.08, -1.29, 0.9, 0.16, 2.58, 0.28, red),
      box(-beam, -1.29, 1.46, long ? 4.405 : 3.98, 2.58, 0.1, black),
      ...(long ? t141Reservoirs() : rearTank(beam)),
      box(-2.33, -0.8, 1.46, 6.65, 1.6, 0.19, black),

      box(4.21, -0.55, 1.46, 1.09, 1.1, 0.59, black),
    ]),
    ...sides.flatMap((s) => [
      board(s, long),
      mount(buffer(s), s * d.extension),
      mount(t11Part('steps:' + s, steps(s)), -d.cab),
    ]),
  ];
}

function railGuards(s: number, long: boolean) {
  return [
    ...sides.flatMap((a) => [
      box(
        a * (long ? 6.26 : 5.96) - 0.045,
        s * 0.82 - 0.04,
        0.09,
        0.09,
        0.08,
        0.95,
        red,
      ),
      box(
        a * (long ? 6.26 : 5.96) - 0.11,
        s * 0.82 - 0.07,
        0.07,
        0.22,
        0.14,
        0.065,
        black,
      ),
    ]),
  ];
}
