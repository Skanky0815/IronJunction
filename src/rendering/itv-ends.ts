import { sideBoards } from './loco-running-boards';
import { paintedBorder } from './itv-lining';
import { point as p } from './modular/assembly';
import { half, piece, sides, pivotOffset } from './itv-gear';
import { box, tube, surface } from './platform-primitives';
import { t3BufferBeam } from './t3-buffer-beam';
import { lampShapes } from './loco-lamp-shapes';
import { LOCO_PAINT as c } from './loco-paint';

const rear = 4.74,
  front = 4.28,
  beamX = half - 0.65;
export const lampX = beamX - 0.18,
  platformZ = 1.243;
const rim = 5.13,
  shoulder = 2.53,
  floor = 1.72;
const { green, black, red, darkRed } = c;
const edge = (y: number, z: number) =>
  p(-rear - (rim - rear) * Math.min(1, (z - floor) / (shoulder - floor)), y, z);

function bunkerSide(s: number) {
  const y = s * 1.356;
  const wall = [
    p(-4.035, y, floor),
    edge(y, floor),
    edge(y, shoulder),
    edge(y, 2.77),
    p(-4.035, y, 2.77),
  ];
  return [
    surface(s > 0 ? wall : wall.reverse(), green, 'locomotivePaint'),
    ...sideTrim(s, y),
  ];
}
function sideTrim(s: number, y: number) {
  return [
    ...paintedBorder(s, 1.36, (d) => [
      [edge(y, floor + d).x + d, floor + d],
      [-rim + d, shoulder],
      [-rim + d, 2.76 - d],
      [-4.035 - d, 2.76 - d],
      [-4.035 - d, floor + d],
    ]),
    ...[2.042, 2.41].map((z) =>
      box(
        edge(y, z).x + 0.07,
        y + s * 0.064 - 0.071,
        z,
        0.2,
        0.142,
        0.033,
        black,
      ),
    ),
  ];
}

function backWall(a: number, b: number) {
  return surface(
    [edge(1.356, a), edge(-1.356, a), edge(-1.356, b), edge(1.356, b)],
    green,
    'locomotivePaint',
  );
}
export function bunker() {
  return piece('bunker', [
    backWall(floor, shoulder),
    backWall(shoulder, 2.77),
    ...sides.flatMap(bunkerSide),
    box(
      -rim - 0.028,
      -1.395,
      2.76,
      rim - 4.01,
      2.79,
      0.052,
      c.greenLight,
      'locomotivePaint',
    ),
    box(-rim + 0.044, -1.314, 2.779, rim - 4.099, 2.628, 0.048, black, 'coal'),
    box(-5.177, -0.865, 2.177, 0.237, 1.73, 0.041, black),
    ...[-0.74, 0, 0.74].map((y) =>
      tube(edge(y, 1.8), p(-5.122, y, 2.18), 0.028, black),
    ),
    ...sides.map((s) =>
      tube(edge(s * 1.21, floor), edge(s * 1.21, shoulder), 0.021, black),
    ),
  ]);
}

function guard(k: number) {
  const y = k * 0.732;
  return [
    box(0.08, y - 0.07, 0.82, 0.146, 0.14, 0.18, red),
    tube(p(0.16, y, 0.904), p(0.16, y, 0.244), 0.041, red),
    box(0.083, y - 0.092, 0.201, 0.154, 0.184, 0.054, red),
  ];
}
function beamSide(k: number) {
  const y = k * 0.58;
  return [
    box(0.08, y - 0.06, 0.82, 0.19, 0.12, 0.39, darkRed, 'locomotivePaint'),
    box(0.08, y - 0.123, 0.858, 0.062, 0.246, 0.325, red),
    box(
      0.083,
      k * 1.152 - 0.05,
      0.91,
      0.417,
      0.1,
      0.268,
      red,
      'locomotivePaint',
    ),
    ...guard(k),
    ...[0.955, 1.127].map((z) =>
      tube(p(-0.079, k * 1.163, z), p(-0.105, k * 1.163, z), 0.027, black),
    ),
  ];
}
export function bogieEnd(s: number, parent: string) {
  const beam = piece(
    'beam:' + s,
    [...t3BufferBeam(-1).shapes, ...sides.flatMap(beamSide)],
    p(pivotOffset - beamX),
    parent,
  );
  const depth = s > 0 ? beamX + 0.08 - front + 0.06 : 0.58;
  const platform = piece(
    'platform:' + s,
    [
      box(-beamX - 0.08, -1.28, 1.18, depth, 2.56, 0.063, black, 'cabMetal'),
      ...lampShapes(-lampX, platformZ),
    ],
    p(beamX),
    beam.id,
  );
  return [beam, platform];
}
export function underframe() {
  return piece('deck', [
    ...runningBoards(),
    ...sides.map((s) =>
      box(
        -rear + 0.106,
        s * 0.41 - 0.072,
        1.31,
        rear + front - 0.212,
        0.144,
        0.325,
        darkRed,
      ),
    ),
    ...sides.map((s) =>
      box(
        s > 0 ? front - 0.106 : -rear,
        -1.367,
        1.31,
        0.106,
        2.734,
        0.325,
        s > 0 ? black : red,
        'locomotivePaint',
      ),
    ),
  ]);
}

function runningBoards() {
  return sideBoards(
    box(-rear, -1.41, 1.635, rear + front, 2.82, 0.085, black, 'cabMetal'),
    0.47,
    -1.88,
    2.77,
  );
}
