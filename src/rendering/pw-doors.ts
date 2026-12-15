import { baggageStep } from '../shared/baggage-steps';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW, pwPart } from './pw-spec';
import { planks, windowShapes, PW_ENTRY, PW_SLIDE } from './pw-body';

export function pwDoors(open = 0) {
  return [-1, 1].flatMap((side) => [
    entryDoor(side),
    pwPart(
      'sliding-door:' + side,
      sliding(side),
      point(open * PW.doorTravel, side * 0.065),
    ),
    doorRails(side),
  ]);
}
function sliding(side: number) {
  const shapes = planks(-0.8, 0.95, side, 1.33, 2.39).concat(
    planks(-0.8, 0.95, side, 2.98, 3.14),
  );
  shapes.push(
    ...planks(-0.8, -0.57, side, 2.39, 2.98),
    ...planks(-0.13, 0.22, side, 2.39, 2.98),
    ...planks(0.66, 0.95, side, 2.39, 2.98),
  );
  return [
    ...shapes,
    ...[-0.57, 0.22].flatMap((x) =>
      windowShapes({ x, width: 0.44, bottom: 2.39, top: 2.98 }, side),
    ),
    ...doorGrilles(side),
    ...[-0.8, 0.91].map((x) =>
      box(x, side * 1.43 - 0.025, 1.33, 0.04, 0.05, 1.81, PW.trim),
    ),
    tube(
      point(0.77, side * 1.48, 1.75),
      point(0.77, side * 1.48, 2.18),
      0.022,
      PW.iron,
    ),
  ];
}
function steps(x: number, side: number, width = 0.96) {
  return [
    box(
      x - width / 2,
      side * 1.48 - 0.18,
      0.66,
      width,
      0.36,
      0.06,
      PW.step,
      'coachPaint',
    ),
    ...[-width / 2 + 0.13, width / 2 - 0.13].map((at) =>
      tube(
        point(x + at, side * 1.35, 1.2),
        point(x + at, side * 1.5, 0.68),
        0.024,
        PW.iron,
      ),
    ),
  ];
}

function entryDoor(side: number) {
  return pwPart('entry:' + side, [
    ...planks(PW_ENTRY.x, PW_ENTRY.x + PW_ENTRY.width, side, 1.3, 2.12),
    ...planks(PW_ENTRY.x, PW_ENTRY.x + PW_ENTRY.width, side, 3.08, 3.21),
    ...windowShapes(
      { x: PW_ENTRY.x + 0.1, width: 0.52, bottom: 2.12, top: 3.08 },
      side,
    ),
    ...[PW_ENTRY.x, PW_ENTRY.x + 0.65].map((x) =>
      box(x, side * 1.4 - 0.025, 1.3, 0.07, 0.05, 1.91, PW.trim),
    ),
    box(
      PW_ENTRY.x + 0.55,
      side * 1.46 - 0.025,
      2.02,
      0.13,
      0.05,
      0.035,
      0xb4a174,
    ),
  ]);
}

function doorGrilles(side: number) {
  return [
    ...[-0.57, 0.22].flatMap((x) =>
      [0.11, 0.22, 0.33].map((dx) =>
        tube(
          point(x + dx, side * 1.47, 2.41),
          point(x + dx, side * 1.47, 2.96),
          0.008,
          0xa3a59a,
        ),
      ),
    ),
  ];
}

function doorRails(side: number) {
  const entryX = PW_ENTRY.x + PW_ENTRY.width / 2;
  return {
    ...pwPart('door-rails:' + side, [
      box(-0.95, side * 1.45 - 0.025, 3.16, 3.8, 0.05, 0.05, PW.iron),
      box(-0.95, side * 1.45 - 0.025, 1.29, 3.8, 0.05, 0.04, PW.iron),
      ...steps(entryX, side, PW_ENTRY.width),
      ...steps(PW_SLIDE.x + PW_SLIDE.width / 2, side, PW_SLIDE.width),
    ]),
    anchors: { shunter: baggageStep('pw', -1, side)! },
  };
}
