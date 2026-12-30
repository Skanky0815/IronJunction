import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t161Gear } from './t161-gear';
import { t11Wheel } from './t11-wheel';
import { move20 } from './t20-model';
import { cityOffsets } from '../shared/t11-geometry';

const g = cityLayouts.t20;
const { black, green, greenLight, red, darkRed } = T11;
const sides = [-1, 1];
const runners = [g.trailingAxle, g.leadingAxle];
export function borsigGear(rotation: number, moving: boolean) {
  const turn = (rotation * g.radius) / g.runnerRadius;
  return [
    ...t161Gear(rotation, g, moving, true)
      .filter((q) => q.id !== 't161:air-tank')
      .map((q) => ({
        ...q,
        base: q.id,
        parent: 't11',
        id: q.id.replace('t161:', 't11:borsig:'),
      })),
    ...runners.flatMap((x) =>
      sides.flatMap((s) =>
        t11Wheel(x, g.runnerRadius, s, false, turn, !moving),
      ),
    ),
  ];
}
function runner(x: number) {
  const s = Math.sign(x);
  return t11Part(
    'runner:' + s,
    [
      tube(p(x, -0.81, 0.425), p(x, 0.81, 0.425), 0.085, black),
      ...sides.flatMap((a) => [
        tube(
          p(x, a * 0.55, 0.425),
          p(x - s * 1.72, a * 0.55, 0.73),
          0.097,
          darkRed,
        ),
        box(x - 0.17, a * 0.55 - 0.08, 0.31, 0.34, 0.16, 0.51, red),
        box(x - 0.46, a * 0.55 - 0.08, 0.78, 0.92, 0.16, 0.13, black),
      ]),
    ],
    p(),
  );
}
function cover(y: number) {
  const at = (x: number, z: number) => p(x, y, z);
  return [
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const edge = (x: number) =>
        p(x, y + 0.447 * Math.cos(a), 0.88 + 0.447 * Math.sin(a));
      return tube(edge(5.098), edge(5.14), 0.025, greenLight);
    }),
    tube(at(5.1, 0.88), at(5.22, 0.88), 0.225, green),
    tube(at(5.22, 0.88), at(5.34, 0.88), 0.135, black),
    tube(at(5.34, 0.88), at(5.43, 0.88), 0.104, greenLight),
    tube(at(5.43, 0.88), at(6.11, 0.88), 0.055, greenLight),
    tube(at(6.11, 0.88), at(6.17, 0.88), 0.074, green),
    tube(at(5.14, 1.36), at(5.6, 1.36), 0.044, greenLight),
  ];
}
function cylinder(s: number) {
  const y = s * 1.14;
  const at = (x: number, z = 0.88) => p(x, y, z);
  return t11Part('cylinder:' + s, [
    tube(at(4.01), at(5.04), 0.51, green),
    box(4.01, y - 0.442, 0.99, 1.03, 0.884, 0.64, green),
    ...[3.95, 5.04].flatMap((x) => [
      tube(at(x), at(x + 0.06), 0.52, black),
      tube(at(x, 1.36), at(x + 0.06, 1.36), 0.235, black),
      tube(at(x - 0.07, 1.36), at(x + 0.13, 1.36), 0.134, green),
    ]),
    ...cover(y),
    tube(p(4.52, y, 1.04), p(4.52, s * 1.656, 1.04), 0.101, greenLight),
    tube(p(4.52, s * 1.656, 1.04), p(4.52, s * 1.672, 1.04), 0.084, green),
    ...[4.18, 4.87].map((x) =>
      box(x, s * 1.53 - 0.055, 1.5, 0.075, 0.11, 0.14, greenLight),
    ),
    box(3.92, y - 0.43, 1.63, 1.21, 0.86, 0.064, black),
    box(4.12, s * 0.75 - 0.2, 1.55, 0.83, 0.4, 0.92, black),
  ]);
}
function suspension(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.08, z);
  return t11Part('suspension:' + s, [
    ...g.axles.map((x) =>
      box(x - 0.22, s * 0.56 - 0.06, 0.5, 0.44, 0.12, 0.43, red),
    ),
    ...[-0.88, 1.75, 3.8].flatMap((x) => [
      box(x - 0.056, s * 0.86 - 0.05, 1.46, 0.112, 0.1, 0.68, black),
      tube(at(x, 2.1), at(x + 0.26, 1.48), 0.052, green),
      box(x - 0.14, s * 1.04 - 0.18, 2.043, 0.3, 0.36, 0.078, green),
    ]),
    tube(p(-0.52, -0.94, 1.83), p(-0.52, 0.94, 1.83), 0.205, black),
    ...[-2.475, -0.825, 0.825, 2.475].flatMap((x) => [
      tube(p(x, s * 0.89, 1.41), p(x, s * 0.89, 0.45), 0.033, black),
      box(x - 0.064, s * 0.79 - 0.085, 0.465, 0.128, 0.17, 0.415, darkRed),
    ]),
  ]);
}
function skirt(s: number) {
  const y = s * 1.32;
  return t11Part('running-board:' + s, [
    box(-6.98, y - 0.04, 1.46, 6.06, 0.08, 0.1, red),
    box(5.1, y - 0.04, 1.13, 1.85, 0.08, 0.08, black),
    tube(p(-2.87, s * 1.116, 1.285), p(-1.69, s * 1.116, 1.285), 0.135, red),
    ...[-2.73, -1.84].map((x) =>
      tube(
        p(x, s * 1.116, 1.285),
        p(x + 0.053, s * 1.116, 1.285),
        0.152,
        darkRed,
      ),
    ),
    box(-5.71, s * 1.04 - 0.15, 1.01, 0.62, 0.3, 0.45, red),
    ...[-6.91, -6.59].map((x) =>
      tube(p(x, y, 1.16), p(x, y, 1.49), 0.022, black),
    ),
    box(-6.93, y - 0.075, 1.14, 0.36, 0.15, 0.035, black),
    ...[-6.72, 6.72].map((x) =>
      box(x, s * 0.78 - 0.045, 0.105, 0.1, 0.09, 0.86, red),
    ),
  ]);
}
export function borsigFrame(
  beam: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
) {
  const d = cityOffsets.t20;
  return [
    mainFrame(),
    ...runners.map(runner),
    ...sides.flatMap((s) => [
      move20(beam(s), s * d.extension),
      move20(
        t11Part('steps:' + s, [
          ...steps(s),
          box(-3.34, s * 1.28 - 0.03, 0.48, 0.74, 0.06, 0.98, red),
        ]),
        -d.cab,
      ),
      cylinder(s),
      skirt(s),
      suspension(s),
    ]),
  ];
}

function mainFrame() {
  return t11Part('frame', [
    box(-6.98, -1.29, 0.85, 0.16, 2.58, 0.39, red),
    box(-6.9, -0.55, 0.89, 13.8, 1.1, 0.24, darkRed),
    box(-5.04, -0.565, 0.57, 9.23, 1.13, 0.91, darkRed),
    box(-6.95, -1.31, 1.47, 6.02, 2.62, 0.09, black),
    box(-6.84, -0.99, 1.13, 2.14, 1.98, 0.34, red),
    box(5.04, -1.29, 1.13, 1.94, 2.58, 0.08, black),
    box(-1.22, -0.62, 1.48, 5.52, 1.24, 0.26, black),
  ]);
}
