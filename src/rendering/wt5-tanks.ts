import { WT5 as g } from '../shared/wt5-geometry';
import { wuerttembergPaint } from './engine-paint';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { black, part, sides } from './vic-gear';
import { stripe } from './vic-body';

const [paint, edge] = wuerttembergPaint;
const lining = 0x9b8967;
const top = g.water(1).z - 0.095;
const front = 3.81,
  bend = 2.24,
  nose = top - 0.14;
export function flatDeck(beam: number) {
  return [
    box(-beam - 0.28, -1.5, g.deck - 0.09, 2 * beam + 0.34, 3, 0.09, black),
    box(-beam, -0.61, 1.46, 2 * beam, 1.22, g.deck - 1.46, black),
    ...sides.map((s) =>
      box(
        -beam - 0.28,
        s * 1.5 - 0.016,
        g.deck - 0.08,
        2 * beam + 0.34,
        0.032,
        0.08,
        edge,
      ),
    ),
  ];
}
function slope(s: number) {
  const a = 0.62 * s,
    b = 1.48 * s;
  return [
    ...[a, b].map((y) =>
      surface([p(bend, y, nose), p(bend, y, top), p(front, y, nose)], paint),
    ),
    surface(
      [p(bend, a, top), p(front, a, nose), p(front, b, nose), p(bend, b, top)],
      paint,
    ),
    tube(p(bend, b, top), p(front, b, nose), 0.024, black),
    tube(p(front, a, nose), p(front, b, nose), 0.024, black),
  ];
}
function panel(s: number, x: number, w: number, h: number) {
  const y = s * 1.493;
  return [
    box(x, y - 0.015, g.deck + 0.09, w, 0.03, h - 0.06, edge),
    ...[x + 0.08, x + w - 0.08].map((u) =>
      box(u, y - 0.025, g.deck + h - 0.015, 0.08, 0.05, 0.04, black),
    ),
  ];
}
function tankDetails(s: number) {
  return [
    ...tankLining(s),
    ...[-1.88, -0.63, 0.64, 1.9, 3.18].map((x) =>
      box(
        x,
        s * 1.48 - 0.012,
        1.68,
        0.026,
        0.024,
        x > bend ? 0.79 : 0.98,
        edge,
      ),
    ),
    box(-0.41, s * 1.497 - 0.019, 2.07, 0.34, 0.038, 0.16, lining),
    box(-0.39, s * 1.518 - 0.007, 2.09, 0.3, 0.014, 0.12, black),
    ...panel(s, 0.81, 0.78, 0.56),
    ...panel(s, 2.85, 0.88, 0.16),
    box(-1.72, s * 1.51 - 0.056, 2.1, 0.29, 0.112, 0.033, black),
  ];
}
export function tank(s: number) {
  const y = s * 1.05 - 0.43;
  return part('tank:' + s, [
    box(-1.9, y, g.deck, bend + 1.9, 0.86, top - g.deck, paint),
    box(bend, y, g.deck, front - bend, 0.86, nose - g.deck, paint),
    box(-3.21, s * 1.438 - 0.045, g.deck, 1.31, 0.09, top - g.deck, paint),
    tube(p(-3.21, s * 1.48, top), p(bend, s * 1.48, top), 0.024, black),
    ...slope(s),
    ...tankDetails(s),
  ]);
}
function rails(s: number) {
  const y = s * 1.37;
  return [
    ...[-5.65, -4.88].map((x) =>
      box(x, y - 0.025, 2.72, 0.046, 0.05, 0.35, black),
    ),
    ...[2.8, 2.88, 2.96, 3.04].flatMap((h) => [
      box(-5.66, y - 0.026, h, 0.84, 0.052, 0.043, edge),
      box(-5.66, s * 0.68 - 0.68, h, 0.052, 1.36, 0.043, edge),
    ]),
  ];
}
function rearSide(s: number) {
  const y = s * 1.49;
  return [
    box(-5.72, y - 0.018, g.deck, 1.86, 0.036, 1.15, paint),
    ...stripe(
      s * 1.514,
      [
        [-5.66, 1.69],
        [-5.61, 1.65],
        [-3.93, 1.65],
        [-3.93, 2.67],
        [-5.66, 2.67],
      ],
      lining,
      0.01,
    ),
    ...[-5.25, -4.78].map((x, i) =>
      box(x, y - 0.09, 2.34 - i * 0.37, 0.29, 0.18, 0.04, black),
    ),
    ...rails(s),
  ];
}
export function bunker() {
  return part('bunker', [
    box(-5.72, -1.475, g.deck, 0.93, 2.95, 1.12, paint),
    box(-5.72, -1.48, 2.71, 0.93, 2.96, 0.02, black),
    ...sides.flatMap(rearSide),
  ]);
}

function tankLining(s: number) {
  return stripe(
    s * 1.486,
    [
      [-3.14, 1.66],
      [3.75, 1.66],
      [3.75, nose - 0.08],
      [bend, top - 0.08],
      [-3.14, top - 0.08],
    ],
    lining,
    0.009,
  );
}
