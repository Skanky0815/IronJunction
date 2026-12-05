import { coachHorizontalHandrails } from './compartment-coach-handrails';
import { coachWindow } from './compartment-coach-windows';
import { coachDoors } from './compartment-coach-doors';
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
    coachRearPanel(variant, side),
    ...Array.from({ length: 5 }, (_, i) => compartment(variant, side, i)),
    ...coachDoors(variant, side),
    coachEndPanel(variant, side),
    coachHorizontalHandrails(side),
  ]);
}
function compartment(variant: CoachLivery, side: number, i: number) {
  const x = coachDoorX(i),
    y = side * 1.4 - 0.045,
    color = coachColor(variant, i);
  return coachPart(`compartment:${side}:${i}`, [
    box(x + 0.4, y, 1.47, 1.04, 0.09, 0.62, color, 'coachPaint'),
    ...doorLining(x, side),
    box(x - 0.41, y, 3.03, 1.85, 0.09, 0.33, color, 'coachPaint'),
    ...[-0.41, 0.4, 1.39].map((dx) =>
      box(x + dx, y, 2.09, 0.07, 0.09, 0.94, color, 'coachPaint'),
    ),
    ...compartmentWindows(x, side, i, color, variant),
    ...doorFrame(x, side),
    ...[x - 0.4, x + 1.4].map((sx) =>
      box(sx, side * 1.458 - 0.012, 1.46, 0.024, 0.024, 1.88, 0x343e31),
    ),
    ...(variant === 'ab3' && i === 0 ? classOneLines(x, side) : []),
  ]);
}
function doorFrame(x: number, side: number) {
  const y = side * 1.473 - 0.015;
  return [
    box(x - 0.38, y, 1.47, 0.035, 0.03, 1.6, 0x343b2e),
    box(x + 0.37, y, 1.47, 0.035, 0.03, 1.6, 0x343b2e),
    box(x - 0.38, y, 3.07, 0.785, 0.03, 0.05, 0x343b2e),
    ...doorHandrails(x, side),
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

function doorLining(x: number, side: number) {
  return [
    box(x - 0.34, side * 1.29 - 0.02, 1.48, 0.68, 0.04, 0.61, 0x30372e),
    box(x - 0.34, side * 1.29 - 0.02, 3.03, 0.68, 0.04, 0.04, 0x30372e),
  ];
}

function compartmentWindows(
  x: number,
  side: number,
  i: number,
  color: number,
  variant: CoachLivery,
) {
  if (i === 1 && variant !== 'b3') return abortWindow(x, side, color);
  const y = side * 1.4 - 0.045;
  return [
    box(x + 0.4, y, 2.09, 0.05, 0.09, 0.94, color, 'coachPaint'),
    ...coachWindow(x + 0.45, side, 0.28, false),
    box(
      x + 0.73,
      y,
      2.09,
      i === 4 ? 0.71 : 0.39,
      0.09,
      0.94,
      color,
      'coachPaint',
    ),
    ...(i === 4 ? [] : coachWindow(x + 1.12, side, 0.28, false)),
  ];
}
function coachRearPanel(variant: CoachLivery, side: number) {
  const y = side * 1.4 - 0.045,
    color = coachColor(variant, 0);
  return coachPart(`rear-panel:${side}`, [
    box(-5.25, y, 1.47, 0.4, 0.09, 0.62, color, 'coachPaint'),
    box(-5.25, y, 3.03, 0.4, 0.09, 0.33, color, 'coachPaint'),
    box(-5.25, y, 2.09, 0.06, 0.09, 0.94, color, 'coachPaint'),
    box(-4.91, y, 2.09, 0.06, 0.09, 0.94, color, 'coachPaint'),
    ...coachWindow(-5.19, side, 0.28, false),
  ]);
}

function abortWindow(x: number, side: number, color: number) {
  const y = side * 1.4 - 0.045;
  return [
    box(x + 0.4, y, 2.09, 0.185, 0.09, 0.94, color, 'coachPaint'),
    ...coachWindow(x + 0.585, side, 0.68, true),
    box(x + 1.265, y, 2.09, 0.195, 0.09, 0.94, color, 'coachPaint'),
  ];
}

function doorHandrails(x: number, side: number) {
  const black = 0x252a27;
  return [-0.425, 0.425].flatMap((dx) => [
    tube(
      point(x + dx, side * 1.54, 1.78),
      point(x + dx, side * 1.54, 2.45),
      0.018,
      black,
    ),
    ...[1.78, 2.45].map((z) =>
      tube(
        point(x + dx, side * 1.445, z),
        point(x + dx, side * 1.54, z),
        0.018,
        black,
      ),
    ),
  ]);
}
