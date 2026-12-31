import { sideBoards } from './loco-running-boards';
import { t3BufferBeam } from './t3-buffer-beam';
import { t3CabBoxes } from './t3-cab-boxes';
import { t3BodyMounts } from './t3-body-mounts';
import { t3CabSteps } from './t3-access';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { T3, t3Part } from './t3-spec';

export function t3Frame(inset = 0) {
  return [
    t3Part('frame', [...frameMembers(), ...runningBoards()]),
    ...[-1, 1].map((end) => t3BufferBeam(end, inset)),
    ...t3CabBoxes(),
    ...[-1, 1].map((side) => t3Part(`steps:${side}`, t3CabSteps(side))),

    t3Part('air-reservoir', airReservoir()),
    ...t3BodyMounts(),
  ];
}

function frameMembers() {
  const rear = T3.frameRear,
    length = T3.frameFront - rear;
  return [
    ...[-1, 1].map((side) =>
      box(rear, side * 0.6 - 0.065, 0.59, length, 0.13, 0.64, T3.red),
    ),
    box(-2.2, -0.53, 0.63, 3.8, 1.06, 0.57, T3.green),
    ...[
      T3.frameRear + 0.2455,
      -1.7,
      T3.axles[1],
      T3.axles[2],
      T3.frameFront - 0.15,
    ].map((x) => box(x, -0.68, 0.94, 0.09, 1.36, 0.26, T3.red)),
  ];
}
const DECK_SPLIT = -1.8;
function runningBoards() {
  const rear = T3.frameRear - 0.08,
    front = T3.frameFront + 0.08,
    plate = (x0: number, x1: number, top: number) => ({
      ...box(x0, -1.27, 1.25, x1 - x0, 2.54, 0.135, T3.red),
      faceStyles: { zMax: { color: top } },
    });
  return [
    plate(rear, DECK_SPLIT, T3.red),
    ...sideBoards(plate(DECK_SPLIT, front, T3.black), 0.5, DECK_SPLIT, 1.94),
  ];
}

function airReservoir() {
  return [
    tube(point(-1.45, 0.95, 1.05), point(-0.35, 0.95, 1.05), 0.13, T3.red),
    ...[-1.45, -0.35].map((x) =>
      tube(
        point(x, 0.95, 1.05),
        point(x + 0.01, 0.95, 1.05),
        0.135,
        T3.darkRed,
      ),
    ),
  ];
}
