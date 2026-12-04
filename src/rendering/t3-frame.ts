import { t3BufferBeam } from './t3-buffer-beam';
import { t3CabBoxes } from './t3-cab-boxes';
import { t3BodyMounts } from './t3-body-mounts';
import { t3CabSteps, t3FrontSteps } from './t3-access';
import { box } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3Frame() {
  return [
    t3Part('frame', [...frameMembers(), ...runningBoards()]),
    ...[-1, 1].map(t3BufferBeam),
    ...t3CabBoxes(),
    ...[-1, 1].map((side) => t3Part(`steps:${side}`, t3CabSteps(side))),
    t3Part('front-steps', t3FrontSteps()),
    ...t3BodyMounts(),
  ];
}

function frameMembers() {
  const rear = T3.frameRear,
    length = T3.frameFront - rear;
  return [
    ...[-1, 1].map((side) =>
      box(rear, side * 0.6 - 0.065, 0.59, length, 0.13, 0.64, T3.darkRed),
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
function runningBoards() {
  const rear = T3.frameRear,
    length = T3.frameFront - rear;
  return [
    box(rear - 0.015, -1.18, 1.28, length + 0.03, 2.36, 0.105, T3.black),
    ...[-1, 1].map((side) =>
      box(rear, side * 1.17 - 0.035, 1.25, length, 0.07, 0.12, T3.red),
    ),
  ];
}
