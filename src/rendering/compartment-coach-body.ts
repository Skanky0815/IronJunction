import { coachWindow } from './compartment-coach-windows';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import {
  COACH_LIVERIES,
  coachPart,
  coachColor,
  coachDoorX,
} from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';

export function coachBody(variant: CoachLivery) {
  return [-1, 1].flatMap((side) => [
    coachPart(`sill:${side}`, [
      box(-5.25, side * 1.4 - 0.045, 1.3, 10.5, 0.09, 0.17, 0x303d32),
    ]),
    coachPart(`rear-panel:${side}`, [
      box(
        -5.25,
        side * 1.4 - 0.045,
        1.47,
        0.4,
        0.09,
        1.89,
        coachColor(variant, 0),
        'coachPaint',
      ),
    ]),
    ...Array.from({ length: 5 }, (_, i) => compartment(variant, side, i)),
    coachEndPanel(variant, side),
  ]);
}
function compartment(variant: CoachLivery, side: number, i: number) {
  const x = coachDoorX(i),
    y = side * 1.4 - 0.045,
    color = coachColor(variant, i);
  return coachPart(`compartment:${side}:${i}`, [
    box(x - 0.41, y, 1.47, 1.85, 0.09, 0.62, color, 'coachPaint'),
    box(x - 0.41, y, 3.03, 1.85, 0.09, 0.33, color, 'coachPaint'),
    ...[-0.41, 0.4, 1.39].map((dx) =>
      box(x + dx, y, 2.09, 0.07, 0.09, 0.94, color, 'coachPaint'),
    ),
    ...[
      coachWindow(x - 0.3, side, 0.6, false),
      coachWindow(x + 0.48, side, 0.86, i === 1),
    ].flat(),
    ...doorFrame(x, side, color),
    ...[x - 0.4, x + 1.4].map((sx) =>
      box(sx, side * 1.458 - 0.012, 1.46, 0.024, 0.024, 1.88, 0x343e31),
    ),
    ...(variant === 'ab3' && i === 0 ? classOneLines(x, side) : []),
  ]);
}
function doorFrame(x: number, side: number, color: number) {
  const y = side * 1.473 - 0.015;
  return [
    box(x - 0.38, y, 1.47, 0.035, 0.03, 1.6, 0x343b2e),
    box(x + 0.37, y, 1.47, 0.035, 0.03, 1.6, 0x343b2e),
    box(x - 0.38, y, 3.07, 0.785, 0.03, 0.05, 0x343b2e),
    box(x - 0.33, y, 1.54, 0.66, 0.025, 0.43, color, 'coachPaint'),
    box(x + 0.22, side * 1.51 - 0.015, 2.05, 0.14, 0.03, 0.027, 0xb8a375),
    tube(
      point(x - 0.45, side * 1.51, 1.95),
      point(x - 0.45, side * 1.51, 2.25),
      0.018,
      0x424b3d,
    ),
  ];
}
function classOneLines(x: number, side: number) {
  const y = side * 1.49 - 0.006;
  return [
    ...[x - 0.4, x + 1.4].map((sx) =>
      box(sx, y, 1.49, 0.018, 0.012, 1.82, 0xc2aa58),
    ),
    ...[1.49, 3.29].map((z) =>
      box(x - 0.4, y, z, 1.81, 0.012, 0.018, 0xc2aa58),
    ),
  ];
}

function coachEndPanel(variant: CoachLivery, side: number) {
  return coachPart(`end-panel:${side}`, [
    box(
      4.38,
      side * 1.4 - 0.045,
      1.47,
      0.06,
      0.09,
      1.89,
      COACH_LIVERIES[variant].color,
      'coachPaint',
    ),
  ]);
}
