import { FRONT_STEP } from '../shared/shunter-platforms';
export { FRONT_STEP };
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';

export const WAGON_PLATFORM_STEP_INSET = 0.38;
export const WAGON_END_STEP = { inset: 0.2, y: 1.27, z: 0.75, thickness: 0.05 };

export const wagonStepAnchor = (end: number, frameEnd: number, side = end) =>
  point(frameEnd + end * FRONT_STEP.reach, side * FRONT_STEP.y, FRONT_STEP.top);

export type GripMount = { x: number; y: number; bottom?: number } | 'none';

export function wagonEndStep(
  end: number,
  side: number,
  mount: GripMount = { x: 0, y: 1.28 },
  iron = 0x343d33,
  tread = 0x4d5545,
  handle = 0x191918,
) {
  const { x, y, z } = wagonStepAnchor(end, 0, side);
  const knee = point(0, y, z - 0.06);
  return [
    box(x - 0.14, y - 0.145, z - 0.045, 0.28, 0.29, 0.045, tread),
    tube(point(0, knee.y, 0.98), knee, 0.032, iron),
    tube(knee, point(end * 0.44, y, knee.z), 0.032, iron),
    ...grabLoop(end, side, mount, handle),
  ];
}

export function grabLoop(
  end: number,
  side: number,
  mount: GripMount,
  color = 0x191918,
) {
  if (mount === 'none') return [];
  const y = side * mount.y;
  const lower = point(end * FRONT_STEP.grip, y, mount.bottom ?? 1.45);
  const upper = point(lower.x, y, 1.81);
  const base = point(end * mount.x, y, lower.z),
    back = point(base.x, y, upper.z);
  return [
    tube(base, lower, 0.018, color),
    tube(lower, upper, 0.018, color),
    tube(upper, back, 0.018, color),
  ];
}

export const wagonSideAnchor = (
  end: number,
  frameEnd: number,
  side: number,
  inset: number,
) =>
  point(
    frameEnd - end * inset,
    side * WAGON_END_STEP.y,
    WAGON_END_STEP.z + WAGON_END_STEP.thickness,
  );

export function wagonSideStep(end: number, side: number, inset: number) {
  const { x, y } = wagonSideAnchor(end, 0, side, inset);
  return [
    endStepPlate(x, y),
    tube(point(x, y, 1.09), point(x, y, 0.76), 0.032, 0x3b4336),
  ];
}
export function wagonDoorStep(bodyHalfWidth: number, side = 1, width = 0.94) {
  const y = bodyHalfWidth - 0.02,
    { z, thickness } = WAGON_END_STEP,
    top = z + thickness,
    half = width / 2;
  const at = (inner: number, outer: number) =>
    side > 0 ? inner : -inner - outer;
  return [
    box(-half, at(y - 0.12, 0.24), z, width, 0.24, thickness, 0x4b5040),
    ...[-1, 1].flatMap((end) =>
      doorStepHanger(end * (half - 0.13), side, y, top),
    ),
  ];
}
function doorStepHanger(x: number, side: number, y: number, top: number) {
  return [
    tube(
      point(x, side * (y - 0.06), 1.25),
      point(x, side * (y - 0.06), top),
      0.025,
      0x3c4436,
    ),
    tube(
      point(x, side * (y - 0.1), top),
      point(x, side * (y + 0.1), top),
      0.022,
      0x3c4436,
    ),
  ];
}

function endStepPlate(x: number, y: number) {
  const { z, thickness } = WAGON_END_STEP;
  return box(x - 0.23, y - 0.12, z, 0.46, 0.24, thickness, 0x4d5545);
}
