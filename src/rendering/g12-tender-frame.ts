import type { Part } from './modular/assembly';
import { locoShuntingSteps } from './loco-shunting-steps';
import { g12 as g, part, sides } from './g12-spec';
import { LOCO_PAINT as c } from './loco-paint';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { piercedPlate } from './g81-tender-frame-plates';

const web = 1.015;
function cheeks(s: number, extra: number) {
  const [rear, middle, front] = g.tender,
    y = s * web;
  const mid = (front + middle) / 2;
  return [
    box(-8.57 - extra, y - 0.065, 1.04, 5.94 + extra, 0.13, 0.115, c.red),
    box(-8.54 - extra, y - 0.065, 0.53, rear + 8.29 + extra, 0.13, 0.51, c.red),
    ...piercedPlate(rear + 0.25, middle - 0.25, y, 0.23),
    ...piercedPlate(middle + 0.25, mid, y, 0.27),
    ...piercedPlate(mid, front - 0.25, y, 0.27),
    box(front + 0.25, y - 0.065, 0.44, 0.68, 0.13, 0.6, c.red),
    box(front + 0.93, y - 0.065, 0.72, 0.19, 0.13, 0.32, c.red),
    box(-8.55 - extra, y - 0.091, 1.08, 5.91 + extra, 0.182, 0.049, c.red),
    ...g.tender.map((x) =>
      box(x - 0.25, y - 0.065, 0.68, 0.5, 0.13, 0.36, c.red),
    ),
    ...[rear - 0.69 - extra, mid, front + 0.7].map((x) =>
      box(x - 0.05, y - 0.094, 0.41, 0.1, 0.188, 0.67, c.darkRed),
    ),
  ];
}
function axleBox(x: number, s: number) {
  const y = s * 1.092;
  return [
    box(x - 0.26, y - 0.1, 0.343, 0.52, 0.2, 0.068, c.darkRed),
    box(x - 0.155, y - 0.15, 0.398, 0.31, 0.3, 0.262, c.red),
    tube(p(x, s * 1.23, 0.5), p(x, s * 1.271, 0.5), 0.107, c.darkRed),
    tube(p(x, s * 1.27, 0.5), p(x, s * 1.284, 0.5), 0.065, c.red),
    box(x - 0.19, y - 0.15, 0.632, 0.38, 0.3, 0.043, c.darkRed),
    box(x - 0.065, y - 0.09, 0.66, 0.13, 0.18, 0.18, c.black),
    ...sides.map((d) =>
      box(x + d * 0.207 - 0.048, y - 0.12, 0.38, 0.096, 0.24, 0.63, c.red),
    ),
  ];
}
function spring(x: number, s: number) {
  const y = s * 1.188;
  return [
    ...[0.31, 0.42, 0.54].map((r, i) =>
      box(x - r, y - 0.08, 0.765 + i * 0.047, 2 * r, 0.16, 0.044, c.darkRed),
    ),
    box(x - 0.063, y - 0.095, 0.736, 0.126, 0.19, 0.19, c.red),
    ...sides.flatMap((d) => [
      box(x + d * 0.52 - 0.045, y - 0.065, 0.77, 0.09, 0.13, 0.396, c.red),
      tube(
        p(x + d * 0.52, s * 1.06, 0.87),
        p(x + d * 0.52, s * 1.279, 0.87),
        0.057,
        c.red,
      ),
    ]),
  ];
}
function brake(x: number, s: number) {
  const y = s * 0.79;
  return [
    ...sides.flatMap((d) => [
      box(
        x + d * 0.564 - 0.046,
        y - 0.062,
        0.366,
        0.092,
        0.124,
        0.236,
        c.darkRed,
      ),
      box(x + d * 0.61 - 0.036, y - 0.046, 0.324, 0.072, 0.092, 0.55, c.black),
      tube(
        p(x + d * 0.61, y, 0.85),
        p(x + d * 0.61, s * web, 0.85),
        0.043,
        c.darkRed,
      ),
    ]),
    tube(p(x - 0.61, y, 0.328), p(x + 0.61, y, 0.328), 0.022, c.black),
  ];
}
function rearClearer(s: number, extra: number) {
  return [
    box(-8.46 - extra, s * 0.78 - 0.045, 0.12, 0.085, 0.09, 0.81, c.red),
    tube(
      p(-8.42 - extra, s * 0.78, 0.29),
      p(-8.15 - extra, s * web, 0.61),
      0.034,
      c.red,
    ),
  ];
}
function access(s: number) {
  const y = 1.36 * s;
  return [
    ...[-3.035, -2.678].map((x) =>
      box(x, y - 0.025, 0.37, 0.056, 0.05, 1.346, c.red),
    ),
    ...[0.37, 0.79, 1.21].map((z) =>
      box(-3.04, y - 0.105, z, 0.421, 0.21, 0.048, c.red),
    ),
    box(-3.04, 1.376 * s - 0.066, 1.67, 0.42, 0.132, 0.045, c.red),
    box(-3.04, 1.345 * s - 0.047, 1.105, 0.42, 0.094, 0.069, c.red),
  ];
}
function bogies(axles: number[], s: number, extra: number) {
  const y = s * web;
  return [
    box(-8.57 - extra, y - 0.06, 1.04, 5.94 + extra, 0.12, 0.115, c.red),
    ...[0, 2].flatMap((i) => {
      const x = axles[i],
        span = axles[i + 1] - x,
        mid = x + span / 2;
      return [
        box(x - 0.34, y - 0.07, 0.91, span + 0.68, 0.14, 0.12, c.red),
        box(x - 0.24, y - 0.07, 0.52, span + 0.48, 0.14, 0.18, c.red),
        box(mid - 0.21, y - 0.095, 0.46, 0.42, 0.19, 0.59, c.darkRed),
        tube(p(mid, y - 0.13, 0.67), p(mid, y + 0.13, 0.67), 0.137, c.red),
        ...sides.map((d) =>
          box(mid + d * 0.36 - 0.06, y - 0.08, 0.38, 0.12, 0.16, 0.58, c.red),
        ),
      ];
    }),
  ];
}
export function tenderFrame(extra = 0, axles = g.tender) {
  return [
    tenderChassis(extra, axles),
    ...locoShuntingSteps('Preußische G 12', 'g12', true),
    part('tender-steps', sides.flatMap(access), 'tender'),
    ...axles.map((x, i) =>
      part(
        'tender-bearing:' + i,
        sides.flatMap((s) => [
          ...axleBox(x, s),
          ...spring(x, s),
          ...brake(x, s),
        ]),
        'tender',
      ),
    ),
  ];
}

function tenderChassis(extra: number, axles: number[]) {
  return part(
    'tender-frame',
    [
      box(-8.59 - extra, -1.333, 1.155, 5.97 + extra, 2.666, 0.065, c.red),
      ...[-8.485 - extra, -6.92, -4.95, -2.84].map((x) =>
        box(x, -0.95, 0.832, 0.146, 1.9, 0.325, c.darkRed),
      ),
      box(-3.13, -0.45, 0.875, 0.513, 0.9, 0.28, c.red),
      ...sides.flatMap((s): Part['shapes'] =>
        axles.length === 4 ? bogies(axles, s, extra) : cheeks(s, extra),
      ),
      ...sides.flatMap((s) => rearClearer(s, extra)),
      tube(p(-2.85, 0, 0.76), p(-2.85, 0, 1.17), 0.085, c.motion),
    ],
    'tender',
  );
}
