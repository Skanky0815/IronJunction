import { panelContour } from './prussian-panel';
import { T91_DROP } from '../shared/t11-geometry';
import { box } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { tankShell } from './t11-city-body';
import { extrude } from './t11-tank-body';

const step = [
  [-2.25, 1.56],
  [-2.16, 1.58],
  [-2.055, 1.67],
  [-1.965, 1.69],
];
const tankFront = 3.04;
export function steppedBoard(s: number) {
  const path = [
    [-5.01, 1.56],
    ...step,
    [tankFront, 1.69],
    [3.32, 1.69],
    [3.46, 1.56 + T91_DROP],
    [4.81, 1.56 + T91_DROP],
  ];
  return t11Part(
    'running-board:0:' + s,
    path.slice(1).flatMap(([x, z], i) => {
      const [a, b] = path[i];
      return boardSegment(s, a, b, x, z);
    }),
  );
}
function boardSegment(s: number, a: number, b: number, x: number, z: number) {
  const parts = extrude(
    [
      [a, b],
      [x, z],
      [x, z - 0.04],
      [a, b - 0.04],
    ],
    s > 0 ? 0.67 : -1.31,
    0.64,
    c.darkRed,
  );
  if (a < tankFront) return parts;
  return parts.map((face) =>
    face.points.every((v) => v.z === b || v.z === z)
      ? { ...face, color: c.black }
      : face,
  );
}
const outline = [
  [-2.86, 1.77],
  [-2.78, 1.68],
  ...step.map(([x, z]) => [x - 0.06, z + 0.12]),
  [2.82, 1.81],
  [2.93, 1.91],
  [2.93, 2.245],
  [2.83, 2.35],
  [0.91, 2.515],
  [-2.78, 2.515],
  [-2.86, 2.435],
];
export function bunkerLining(s: number) {
  const path = [
    [-4.94, 1.76],
    [-4.865, 1.68],
    [-4.42, 1.68],
    [-4.34, 1.76],
    [-4.34, 2.48],
    [-4.42, 2.56],
    [-4.865, 2.56],
    [-4.94, 2.48],
  ];
  return panelContour(
    path.map(([x, z]) => [x, z - T91_DROP]),
    s * 1.299,
  );
}
function fascia(s: number) {
  const y = s * 1.275 - 0.011;
  return [
    box(-2.965, y, 1.69, 1.075, 0.022, 0.96, c.green),
    box(-2.965, y, 1.56, 0.715, 0.022, 0.13, c.green),
    ...step.slice(1).flatMap(([x, z], i) => {
      const [a, b] = step[i];
      return extrude(
        [
          [a, b],
          [x, z],
          [x, 1.695],
          [a, 1.695],
        ],
        y,
        0.021,
        c.green,
      );
    }),
    ...panelContour(outline, s * 1.293),
  ];
}
export function waterTank(s: number) {
  return t11Part('water-tank:' + s, [
    ...tankShell([-1.89, tankFront, 2.615, 1.69, s > 0 ? 0.615 : -1.285, 0.91]),
    ...fascia(s),
    box(-1.33, s * 1.295 - 0.015, 2.14, 0.56, 0.03, 0.3, c.black),
  ]);
}
