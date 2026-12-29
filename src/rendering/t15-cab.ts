import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { t11CabDoor } from './t11-cab-door';
import { windowPane } from './t14-cab';
import { extrude } from './t11-tank-body';
import { T15_DROP, cityOffsets, T15_COAL } from '../shared/t11-geometry';
import { tiltT11Part } from './t11-hinge';
import { t11Opening } from './t11-motion';

const { black, green, greenLight } = T11;
const { rear, top, start } = T15_COAL;
const front = -2.44;
const sides = [-1, 1];
const move = (q: Part, x: number) => ({ ...q, origin: p(q.origin.x + x) });
function side(s: number) {
  const y = s * 1.235;
  const wall = (x: number, end: number, z: number, h: number) =>
    box(x, y - 0.035, z, end - x, 0.07, h, green);
  return t11Part('cab-side:' + s, [
    wall(rear, -4.57, 1.56, 2.09),
    wall(-3.85, front, 1.56, 1.11),
    wall(-3.85, front, 2.67, 0.13),
    wall(-4.57, front, 3.43, 0.22),
    wall(-3.4, -3.14, 2.8, 0.63),
    wall(-2.75, front, 2.8, 0.63),
    ...windowPane(s, -3.14, 0.39, 0.63),
    ...[-4.59, -3.83].map((x) =>
      tube(p(x, s * 1.3, 1.57), p(x, s * 1.3, 2.8), 0.021, greenLight),
    ),
    ...[rear + 0.07, front - 0.08].map((x) =>
      tube(p(x, s * 1.28, 1.6), p(x, s * 1.28, 3.61), 0.019, greenLight),
    ),
    box(-3.85, y - 0.055, 2.65, 1.41, 0.11, 0.035, greenLight),
  ]);
}
function bunkerSide(s: number) {
  return [
    ...extrude(
      [
        [rear, 1.56],
        [rear, top],
        [start, top],
        [-5.48, 2.11],
      ],
      s * 1.23 - 0.035,
      0.07,
      green,
    ),
    ...[
      [-5.26, 1.97],
      [-5.42, 2.45],
    ].map(([x, z]) => box(x, s * 1.31 - 0.07, z, 0.21, 0.14, 0.035, black)),
  ];
}
function bunker() {
  return t11Part('coal-bunker', [
    ...sides.flatMap(bunkerSide),
    ...extrude(
      [
        [rear, 1.56],
        [rear, 1.69],
        [-5.42, 2.14],
        [start + 0.06, top],
        [start, top],
        [-5.48, 2.11],
      ],
      -1.2,
      2.4,
      green,
    ),
    box(
      start + 0.06,
      -1.2,
      top - 0.14,
      rear - start - 0.06,
      2.4,
      0.05,
      0x30352b,
      'coal',
    ),
    box(-5.71, -0.6, 2.46, 0.23, 1.2, 0.04, black),
  ]);
}
export function hagansLid(opening: number) {
  return tiltT11Part(
    t11Part(
      'hatch:coal',
      [box(start - rear, -1.27, 0, rear - start, 2.54, 0.045, black)],
      p(rear, 0, top - T15_DROP),
    ),
    'y',
    1.35 * t11Opening(opening),
  );
}
export function hagansCab() {
  return [
    ...t11CabEnds(0.11).map((q, i) =>
      move(q, i ? front - T11.cabFront : rear - T11.cabRear),
    ),
    ...sides.flatMap((s) => [
      side(s),
      move(t11CabDoor(s), -cityOffsets.t15.cab),
    ]),
    t11Part('cab-floor', [
      box(rear, -1.27, 1.52, front - rear, 2.54, 0.04, black),
    ]),
    t11Part('cab-interior', [
      box(front - 0.46, -0.65, 1.56, 0.46, 1.3, 1.24, black),
    ]),
    t11Part(
      'cab-roof',
      t11CabRoof(rear - 0.07, front + 0.14, 1.39, 3.65, 0.25),
    ),
    ...[-4.24, -3.22].map((x, i) =>
      t11Part('ventilator:' + i, [
        box(x - 0.25, -0.43, 3.85, 0.5, 0.86, 0.16, black),
        ...t11CabRoof(x - 0.29, x + 0.29, 0.49, 4.01, 0.05),
      ]),
    ),
    bunker(),
  ];
}
