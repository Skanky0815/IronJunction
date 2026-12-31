import {
  wagonEndStep,
  type GripMount,
  WAGON_PLATFORM_STEP_INSET,
  wagonSideStep,
} from './goods-wagon-steps';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonCoupling } from './goods-wagon-coupling';
import { wagonPart } from './goods-wagon-primitives';

export const wagonFrameEnd = (end: number, brakeCab: boolean) =>
  end < 0 ? -4 : brakeCab ? 4.3 : 4;
export const wagonFrameCenter = (brakeCab: boolean) =>
  (wagonFrameEnd(1, brakeCab) - 4) / 2;
export const wagonFrameLength = (brakeCab: boolean) =>
  wagonFrameEnd(1, brakeCab) + 5.3;
const wall: GripMount = { x: 0.06, y: 1.28 };
export function wagonFrame(brakeCab: boolean, mount: GripMount = wall) {
  const rear = wagonFrameEnd(1, brakeCab),
    length = rear + 4;
  return [
    wagonPart('frame', [
      ...[-1, 1].map((s) =>
        box(-4, s * 1.16 - 0.07, 0.94, length, 0.14, 0.26, 0x313a30),
      ),
      ...[-3.97, -2.25, 0, 2.25, rear - 0.03].map((x) =>
        box(x - 0.055, -1.26, 0.99, 0.11, 2.52, 0.18, 0x42483b),
      ),
      ...[-1, 1].map((s) =>
        box(-4, s * 1.13 - 0.09, 1.18, length, 0.18, 0.045, 0x535846),
      ),
      box(-3.85, -0.2, 0.98, length - 0.3, 0.4, 0.15, 0x333a30),
    ]),
    ...[-1, 1].map((end) =>
      wagonPart(
        `end:${end}`,
        endFittings(end, brakeCab && end > 0, true, mount),
        point(wagonFrameEnd(end, brakeCab)),
      ),
    ),
    wagonPart('brake-rigging', [
      tube(point(-2.7, 0.2, 0.72), point(3.5, 0.2, 0.72), 0.024, 0x55584b),
      box(-0.4, -0.06, 0.7, 0.8, 0.12, 0.08, 0x353d31),
    ]),
  ];
}
export function openWagonEnd(end: number, platform: boolean) {
  return endFittings(end, false, !(platform && end > 0), { x: 0.038, y: 1.21 });
}

export function endFittings(
  end: number,
  bilateralSteps = false,
  steps = true,
  mount?: GripMount,
) {
  return [
    box(-0.075, -1.27, 0.9, 0.15, 2.54, 0.27, 0x363d31),
    ...[-1, 1].flatMap((side) => buffer(end, side)),
    ...(!steps
      ? []
      : bilateralSteps
        ? [-1, 1].flatMap((side) =>
            wagonSideStep(end, side, WAGON_PLATFORM_STEP_INSET),
          )
        : wagonEndStep(end, end, mount)),
    ...wagonCoupling(),
  ];
}
function buffer(end: number, side: number) {
  const y = side * 0.875;
  return [
    box(-0.055, y - 0.15, 0.87, 0.11, 0.3, 0.3, 0x343c32),
    tube(point(0, y, 1.04), point(end * 0.29, y, 1.04), 0.105, 0x434b3e),
    tube(
      point(end * 0.24, y, 1.04),
      point(end * 0.6, y, 1.04),
      0.065,
      0x6b7060,
    ),
    tube(point(end * 0.6, y, 1.04), point(end * 0.65, y, 1.04), 0.19, 0x4c5348),
  ];
}
