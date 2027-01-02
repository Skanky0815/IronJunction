import { schwerinSide } from './schwerin-model';
import { compartmentX } from '../shared/schwerin';
import { coachHorizontalHandrails } from './compartment-coach-handrails';
import { coachWindow } from './compartment-coach-windows';
import { coachDoors, doorSill } from './compartment-coach-doors';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import {
  COACH,
  COACH_DOOR_BOTTOM,
  COACH_LIVERIES,
  coachPart,
  coachColor,
  coachDoorX,
} from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';

export function coachBody(variant: CoachLivery) {
  return [-1, 1].flatMap((side) => [
    coachRearPanel(variant, side),
    ...(variant === 'mffec3'
      ? schwerinSide(side)
      : Array.from({ length: 5 }, (_, i) => compartment(variant, side, i))),
    ...coachDoors(variant, side),
    coachEndPanel(variant, side),
    coachHorizontalHandrails(
      side,
      variant === 'mffec3' ? compartmentX : undefined,
      COACH_LIVERIES[variant].classes.length,
    ),
  ]);
}
function compartment(variant: CoachLivery, side: number, i: number) {
  const x = coachDoorX(i),
    y = side * 1.4 - 0.045,
    color = coachColor(variant, i);
  return coachPart(`compartment:${side}:${i}`, [
    doorSill(x, side, color),
    box(x - 0.41, y, COACH.floor, 0.07, 0.09, 0.79, color, 'coachPaint'),
    box(x + 0.34, y, COACH.floor, 1.1, 0.09, 0.79, color, 'coachPaint'),
    box(x - 0.34, side * 1.29 - 0.02, 3.03, 0.68, 0.04, 0.04, 0x30372e),
    box(x - 0.41, y, 3.03, 1.85, 0.09, 0.33, color, 'coachPaint'),
    ...[-0.41, 0.4, 1.39].map((dx) =>
      box(x + dx, y, 2.09, 0.07, 0.09, 0.94, color, 'coachPaint'),
    ),
    ...compartmentWindows(x, side, i, color, variant),
    ...doorFrame(x, side),
    ...[x - 0.4, x + 1.4].map((sx) =>
      box(sx, side * 1.458 - 0.012, 1.33, 0.024, 0.024, 2.01, 0x343e31),
    ),
    ...(variant === 'ab3' && i === 0 ? classOneLines(x, side) : []),
  ]);
}
function doorFrame(x: number, side: number) {
  const bottom = COACH_DOOR_BOTTOM;
  const y = side * 1.473 - 0.015;
  return [
    box(x - 0.38, y, bottom, 0.035, 0.03, 3.07 - bottom, 0x343b2e),
    box(x + 0.37, y, bottom, 0.035, 0.03, 3.07 - bottom, 0x343b2e),
    box(x - 0.38, y, 3.07, 0.785, 0.03, 0.05, 0x343b2e),
    ...doorHandrails(x, side),
  ];
}
function classOneLines(x: number, side: number) {
  const y = side * 1.49 - 0.006;
  return [
    ...[x - 0.4, x + 1.4].map((sx) =>
      box(sx, y, 1.306, 0.018, 0.012, 2.004, 0xc2aa58),
    ),
    ...[1.306, 3.29].map((z) =>
      box(x - 0.4, y, z, 1.81, 0.012, 0.018, 0xc2aa58),
    ),
  ];
}

function coachEndPanel(variant: CoachLivery, side: number) {
  return coachPart(`end-panel:${side}`, [
    box(
      4.38,
      side * 1.4 - 0.045,
      COACH.floor,
      0.06,
      0.09,
      2.06,
      COACH_LIVERIES[variant].color,
      'coachPaint',
    ),
  ]);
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
    box(-5.25, y, COACH.floor, 0.38, 0.09, 0.79, color, 'coachPaint'),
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
