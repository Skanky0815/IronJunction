import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 } from './t11-spec';
import { part, sides } from './t161-gear';
import { extrude } from './t11-tank-body';
import { t11Lantern } from './t11-lamps';
import { smokeboxCladding } from './t16-details';

const { green, greenLight, black, red, darkRed } = T11;

export function graffenstadenTank(s: number) {
  const y = s * 1.02;
  return [
    ...tankShell(y),
    ...tankLip(y),
    ...[-2.19, -1.55, -0.89, -0.23, 0.43, 1.09, 1.75, 2.29].map((x) => {
      const bottom = x > 1 && x < 2 ? 1.83 : 1.56;
      return box(
        x,
        s * 1.4 - 0.009,
        bottom,
        0.026,
        0.018,
        2.75 - (Math.max(0, x - 0.88) * 0.12) / 1.46 - bottom,
        greenLight,
      );
    }),
    ...[1.9, 2.31].map((z) =>
      box(2.34, y + 0.12 * s - 0.16, z, 0.09, 0.32, 0.034, greenLight),
    ),
  ];
}

function boilerPipes(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.89, z);
  return part('boiler-lines:' + s, [
    tube(at(-2.28, 3.14), at(3.82, 3.14), 0.023, greenLight),
    tube(at(3.82, 3.14), p(5.11, s * 0.88, 3.14), 0.023, black),
    ...[-1.85, -0.56, 0.64, 1.93, 3.12, 4.84].map((x) =>
      tube(p(x, s * 0.6, 3.14), at(x, 3.14), 0.018, black),
    ),
    tube(at(-2.28, 2.92), at(3.15, 2.92), 0.032, black),
    tube(at(3.15, 2.92), p(3.38, s * 1.01, 2.55), 0.032, black),
    ...[-1.59, 2.61].flatMap((x) => [
      tube(p(x, s * 0.33, 3.56), at(x - 0.18, 3.03), 0.025, black),
      tube(at(x - 0.18, 3.03), at(x - 0.18, 2.59), 0.025, black),
      ...(x > 0
        ? [tube(at(x - 0.18, 2.59), p(2.31, s * 0.89, 2.48), 0.025, black)]
        : []),
    ]),
    tube(p(1.02, s * 0.12, 3.75), at(0.83, 3.28), 0.045, black),
    tube(at(0.83, 3.28), at(3.26, 3.28), 0.045, black),
    tube(at(3.26, 3.28), p(3.62, s * 1.01, 2.67), 0.045, black),
  ]);
}

function cylinderTrim(s: number) {
  const y = s * 1.14;
  return part('cladding:' + s, [
    ...smokeboxCladding(s, 4.07, 5.01, 1.602),
    tube(p(5.22, y, 0.88), p(5.88, y, 0.88), 0.044, black),
    tube(p(5.06, y, 0.88), p(5.19, y, 0.88), 0.128, black),
    tube(p(4.5, s * 1.54, 1.17), p(4.5, s * 1.55, 1.17), 0.083, greenLight),
    box(5.46, s * 0.72 - 0.055, 0.75, 0.22, 0.11, 0.08, black),
    box(5.47, s * 0.72 - 0.037, 0.11, 0.08, 0.074, 0.72, black),
    box(5.44, s * 0.72 - 0.1, 0.1, 0.17, 0.2, 0.05, black),
    box(0.84, s * 1.23 - 0.05, 1.19, 1.46, 0.1, 0.072, red),
    ...[0.84, 2.22].map((x) =>
      box(x, s * 1.23 - 0.05, 1.26, 0.08, 0.1, 0.19, darkRed),
    ),
  ]);
}

export function graffenstadenFittings() {
  return [
    part('heater-fittings', [
      ...[-0.85, 0.98].map((x) =>
        tube(p(x, 0, 3.75), p(x + 0.056, 0, 3.75), 0.249, black),
      ),
      ...[-1.37, -0.13, 1.17, 2.39, 3.74].map((x) =>
        tube(p(x, 0, 2.7), p(x + 0.04, 0, 2.7), 0.822, greenLight),
      ),
    ]),
    ...sides.flatMap((s) => [boilerPipes(s), cylinderTrim(s), cabTrim(s)]),
  ];
}

export function doorLamp() {
  return [
    box(5.27, -0.052, 2.91, 0.2, 0.104, 0.09, black),
    ...t11Lantern(5.43, 0, 3.13),
  ];
}

function tankShell(y: number) {
  return extrude(
    [
      [-2.27, 1.56],
      [1.04, 1.56],
      [1.04, 1.72],
      [1.07, 1.8],
      [1.15, 1.83],
      [1.99, 1.83],
      [2.07, 1.8],
      [2.1, 1.72],
      [2.1, 1.56],
      [2.34, 1.56],
      [2.34, 2.63],
      [0.88, 2.75],
      [-2.27, 2.75],
    ],
    y - 0.38,
    0.76,
    green,
  );
}
function tankLip(y: number) {
  return extrude(
    [
      [-2.27, 2.803],
      [-2.27, 2.75],
      [0.88, 2.75],
      [2.34, 2.63],
      [2.34, 2.683],
      [0.88, 2.803],
    ],
    y - 0.4,
    0.8,
    green,
  );
}

function cabTrim(s: number) {
  const y = s * 1.467;
  const corners = [-4.05, -3.53, -3.41, -2.97, -2.85, -2.39].map((x, i) => {
    const sign = i % 2 === 0 ? 1 : -1;
    const top = i < 2 ? 3.59 : 3.54;
    const r = i < 2 ? 0.085 : 0.05;
    const points = [
      p(x, y, top),
      p(x + sign * r, y, top),
      p(x + sign * 0.29 * r, y, top - 0.29 * r),
      p(x, y, top - r),
    ];
    return surface(s * sign > 0 ? points : points.reverse(), green);
  });
  return part('cab-trim:' + s, [
    ...corners,
    box(-4.84, s * 1.465 - 0.033, 3.647, 2.56, 0.066, 0.048, greenLight),
    box(-4.045, s * 1.475 - 0.02, 2.69, 0.506, 0.04, 0.055, greenLight),
    ...[-4.04, -3.556].map((x) =>
      box(x, s * 1.475 - 0.013, 1.63, 0.028, 0.026, 1.06, greenLight),
    ),
  ]);
}
