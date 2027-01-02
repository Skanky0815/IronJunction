import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import type { Talbot } from '../shared/el-talbot';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { ends, part } from './ot-body';

export const iron = 0x505758,
  edge = 0x63696a,
  black = 0x17191b;
const left = -4.32,
  right = 3.54,
  span = right - left;
const divisions = [left, -3.93, -2.61, -1.79, -0.41, 0.41, 1.79, 2.61, right];

function side(s: number) {
  const y = s * 1.35;
  return [
    box(left, y - 0.025, 3.04, span, 0.05, 0.51, iron, 'coachPaint'),
    box(left, y - 0.05, 3.54, span, 0.1, 0.045, edge),
    surface(
      [
        p(left, y, 3.05),
        p(right, y, 3.05),
        p(right, s * 0.84, 2.32),
        p(left, s * 0.84, 2.32),
      ],
      iron,
      'coachPaint',
    ),
    box(left, s * 0.84 - 0.05, 2.26, span, 0.1, 0.1, edge),
    tube(p(left - 0.22, y, 2.58), p(right, y, 2.58), 0.032, black),
    ...divisions.flatMap((x) => [
      box(x - 0.025, y + s * 0.028 - 0.02, 3.04, 0.05, 0.04, 0.5, edge),
      tube(p(x, y + s * 0.02, 3.05), p(x, s * 0.89, 2.31), 0.033, edge),
      tube(p(x, s * 1.03, 2.58), p(x, y, 2.58), 0.024, black),
    ]),
    ...[-2.2, 0, 2.2].flatMap((x) => axlePanel(x, s)),
  ];
}
function axlePanel(x: number, s: number) {
  const y = s * 1.15;
  return [
    box(x - 0.42, y - 0.035, 1.04, 0.84, 0.07, 0.61, iron, 'coachPaint'),
    box(x - 0.42, y - 0.05, 1.63, 0.84, 0.1, 0.055, edge),
    ...ends.map((e) =>
      tube(
        p(x + e * 0.41, y, 1.62),
        p(x + e * 0.41, s * 0.88, 2.34),
        0.035,
        edge,
      ),
    ),
  ];
}
function endWall(e: number) {
  const x = e > 0 ? right : left;
  return [
    box(x - 0.025, -1.35, 3.04, 0.05, 2.7, 0.51, iron, 'coachPaint'),
    surface(
      [
        p(x, -1.35, 3.05),
        p(x, 1.35, 3.05),
        p(x, 0.84, 2.32),
        p(x, -0.84, 2.32),
      ],
      iron,
      'coachPaint',
    ),
    box(x - 0.05, -1.36, 3.54, 0.1, 2.72, 0.045, edge),
    ...ends.map((s) =>
      tube(p(x, s * 0.84, 2.32), p(x - e * 0.22, s * 0.86, 1.15), 0.065, black),
    ),
  ];
}
function outlet(x: number, s: number, w: number) {
  const y = s * 1.39,
    a = x + (s * w) / 2,
    b = x - (s * w) / 2;
  return [
    surface(
      [
        p(a, y, 0.54),
        p(b, y, 0.54),
        p(b, s * 0.27, 1.48),
        p(a, s * 0.27, 1.48),
      ],
      iron,
      'coachPaint',
    ),
    box(x - w / 2, y - 0.035, 0.52, w, 0.07, 0.05, edge),

    ...[a, b].flatMap((d) => cheek(d, s, y)),
  ];
}
function cheek(d: number, s: number, y: number) {
  return [
    surface(
      [
        p(d, y, 0.54),
        p(d, s * 0.84, 2.32),
        p(d, s * 0.27, 2.32),
        p(d, s * 0.27, 1.48),
      ],
      iron,
      'coachPaint',
    ),
    tube(p(d, y, 0.54), p(d, s * 0.84, 2.32), 0.025, edge),
  ];
}
function cab() {
  return part('brakehouse', [
    box(3.55, -0.84, 1.19, 0.79, 1.68, 0.06, black),
    box(3.55, -0.84, 1.25, 0.04, 1.68, 2.08, black),
    box(3.48, -0.92, 3.32, 0.93, 1.84, 0.075, black),
    box(4.3, -0.84, 1.25, 0.04, 1.68, 1.22, iron, 'coachPaint'),
    box(4.3, -0.84, 2.93, 0.04, 1.68, 0.39, iron, 'coachPaint'),
    ...brakeCabGlass(p(4.32, -0.2, 2.47), 0.4, 0.46, 'x'),
    ...ends.flatMap(cabSide),
  ]);
}
function cabSide(s: number) {
  const y = s * 0.82 - 0.02;
  return [
    box(4.3, s > 0 ? 0.2 : -0.84, 2.47, 0.04, 0.64, 0.46, iron, 'coachPaint'),
    box(3.58, y, 1.25, 0.72, 0.04, 1.25, iron, 'coachPaint'),
    box(3.58, y, 2.93, 0.72, 0.04, 0.39, iron, 'coachPaint'),
    box(3.58, y, 2.5, 0.31, 0.04, 0.43, iron, 'coachPaint'),
    box(4.12, y, 2.5, 0.18, 0.04, 0.43, iron, 'coachPaint'),
    ...brakeCabGlass(p(3.89, s * 0.82, 2.5), 0.23, 0.43, 'y'),
    tube(p(4.29, s * 0.95, 1.25), p(4.29, s * 0.95, 2.67), 0.026, edge),
    tube(p(4.29, s * 0.95, 2.67), p(4.29, s * 0.84, 2.67), 0.023, edge),
    box(3.53, s * 1.09 - 0.25, 1.18, 0.83, 0.5, 0.065, black),
  ];
}
export function omtParts(t: Talbot) {
  return [
    part('hopper', [
      ...ends.flatMap(side),
      ...ends.flatMap(endWall),
      box(left, -0.84, 2.27, span, 1.68, 0.055, black),
      ...[-2.2, 0, 2.2].map((x) =>
        box(x - 0.035, -1.35, 3.44, 0.07, 2.7, 0.1, edge),
      ),
    ]),
    cab(),
    brakeCabInterior('ot:brake-interior', 'ot', p(3.92, 0, 1.25)),
    ...t.bays.map((x, i) =>
      part(
        'chute:' + i,
        ends.flatMap((s) =>
          outlet(x, s, x > 3 ? 0.94 : x < -3 ? 1.12 : t.pitch),
        ),
      ),
    ),
  ];
}
