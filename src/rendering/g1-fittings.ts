import { G1 as g } from '../shared/s1-geometry';
import { point } from './modular/assembly';
import { G3 as c, g3Part } from './g3-spec';
import { box, tube } from './platform-primitives';
import { uprightRevolve } from './g3-shapes';
import { turned } from './s9-hatches';
import { windowCorners, ruhrPanel } from './s1-cab';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

export function ostbahnSide(s: number) {
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, s * 1.33 - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-side:' + s, [
    ...ruhrPanel(s),
    wall(-0.995, 1.441, 1.23, 0.99),
    wall(-0.995, 0.046, 2.22, 1.115),
    wall(-0.39, 0.202, 2.22, 0.91),
    wall(0.297, 0.149, 2.22, 0.91),
    wall(-0.995, 1.441, 3.13, 0.205),
    ...windowCorners(-0.949, s, false, 3.13, 2.22, 0.559),
    ...windowCorners(-0.188, s, false, 3.13, 2.22, 0.485),
    {
      ...box(-0.188, s * 1.33 - 0.005, 2.22, 0.485, 0.01, 0.91, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    box(-1.025, s * 1.35 - 0.02, 2.12, 1.5, 0.04, 0.035, c.greenLight),
    box(-1.44, s * 1.33 - 0.02, 3.17, 0.445, 0.04, 0.16, c.green),
  ]);
}

function stack() {
  return g3Part(
    'chimney',
    uprightRevolve(
      g.chimney.x,
      0,
      [
        [2.59, 0.32],
        [2.74, 0.244],
        [2.95, 0.172],
        [3.11, 0.172],
        [3.14, 0.197],
        [3.18, 0.197],
        [3.19, 0.176],
        [4.15, 0.269],
        [4.16, 0.286],
        [4.2, 0.286],
        [4.2, 0.219],
        [4.06, 0.213],
      ],
      c.black,
    ),
  );
}
function valve() {
  const at = (z: number) => point(g.valve.x, 0, z);
  return g3Part('safety-valve', [
    ...uprightRevolve(
      g.valve.x,
      0,
      [
        [2.6, 0.245],
        [2.73, 0.19],
        [2.78, 0.09],
        [2.97, 0.09],
        [3, 0.143],
        [3.31, 0.143],
        [3.34, 0.067],
        [3.61, 0.067],
      ],
      c.black,
    ),
    ...[3.02, 3.14, 3.26].map((z) =>
      tube(at(z), at(z + 0.028), 0.158, c.brass),
    ),
    tube(point(0.44, 0, 2.93), point(4.44, 0, 2.93), 0.018, c.black),
    ...[1.36, 2.15, 2.62, 3.08].map((x) =>
      tube(point(x, 0, 2.65), point(x, 0, 2.95), 0.024, c.black),
    ),
  ]);
}
function steamPipe(s: number) {
  const elbow = point(4.28, s * 0.53, 2.71);
  const bend = point(4.53, s * 0.784, 2.39);
  const foot = point(4.98, s * 0.827, 1.88);
  return [
    tube(point(4.16, s * 0.105, 2.85), elbow, 0.119, c.black),
    tube(elbow, bend, 0.119, c.black),
    tube(bend, foot, 0.119, c.black),
    tube(foot, point(5.04, s * 0.624, 1.84), 0.128, c.black),
    tube(
      point(4.98, s * 0.76, 1.88),
      point(5.01, s * 0.7, 1.86),
      0.157,
      c.black,
    ),
  ];
}
export function ostbahnFittings() {
  return [
    stack(),
    valve(),
    g3Part('steam-dome', [
      ...uprightRevolve(
        4.16,
        0,
        [
          [2.6, 0.263],
          [2.73, 0.22],
          [3, 0.22],
          [3.02, 0.246],
          [3.06, 0.246],
          [3.09, 0.04],
          [3.18, 0.04],
        ],
        c.green,
      ),
      ...[-1, 1].flatMap(steamPipe),
    ]),
  ];
}
export const sandPivot = point(g.sand.x - 0.21, g.sand.y, g.sand.z - 0.027);
export function ostbahnLid(open = 0) {
  const { x, y, z } = sandPivot;
  return turned(
    g3Part('sand-lid', [box(x, y - 0.19, z, 0.42, 0.38, 0.032, c.green)]),
    sandPivot,
    open * Math.PI * 0.48,
    'y',
  );
}
export function deckSand() {
  const { x, y, z } = sandPivot;
  return g3Part('sand-box', [
    box(x + 0.015, y - 0.175, 1.23, 0.39, 0.35, 0.04, c.green),
    ...[-1, 1].flatMap((s) => [
      box(x + 0.015, y + s * 0.16 - 0.015, 1.27, 0.39, 0.03, z - 1.27, c.green),
      box(
        x + 0.21 + s * 0.18 - 0.015,
        y - 0.145,
        1.27,
        0.03,
        0.29,
        z - 1.27,
        c.green,
      ),
    ]),
    tube(point(x + 0.21, y, 1.23), point(1.75, 0.74, 0.18), 0.025, c.red),
  ]);
}
