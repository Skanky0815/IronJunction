import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';

export const WAGON_PLATFORM_STEP_INSET = 0.38;
export const WAGON_END_STEP = { inset: 0.2, y: 1.27, z: 0.75, thickness: 0.05 };
export const wagonStepAnchor = (
  end: number,
  frameEnd: number,
  side = 1,
  inset = WAGON_END_STEP.inset,
) =>
  point(
    frameEnd - end * inset,
    side * WAGON_END_STEP.y,
    WAGON_END_STEP.z + WAGON_END_STEP.thickness,
  );
export function wagonEndStep(
  end: number,
  side: number,
  inset = WAGON_END_STEP.inset,
) {
  const x = -end * inset,
    y = side * WAGON_END_STEP.y;
  return [
    endStepPlate(x, y),
    ...[-0.16, 0.16].map((dx) =>
      tube(
        point(x + dx, side * 1.16, 1.09),
        point(x + dx, y, 0.76),
        0.024,
        0x3b4336,
      ),
    ),
  ];
}
export function wagonDoorStep(bodyHalfWidth: number) {
  const y = bodyHalfWidth - 0.02;
  return [
    box(-0.47, y - 0.12, 0.9, 0.94, 0.24, 0.045, 0x4b5040),
    ...[-0.34, 0.34].flatMap((x) => [
      box(x - 0.035, 1.12, 1.06, 0.07, 0.09, 0.15, 0x3c4436),
      tube(point(x, 1.16, 1.16), point(x, y, 0.91), 0.025, 0x3c4436),
      tube(point(x, y - 0.1, 0.9), point(x, y + 0.1, 0.9), 0.022, 0x3c4436),
    ]),
  ];
}

function endStepPlate(x: number, y: number) {
  const { z, thickness } = WAGON_END_STEP;
  return box(x - 0.23, y - 0.12, z, 0.46, 0.24, thickness, 0x4d5545);
}
