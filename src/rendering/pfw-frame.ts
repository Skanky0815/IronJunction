import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { WAGON_END_STEP } from './goods-wagon-steps';
import { PFW as G, pfwAdopt, pfwPart as part } from './pfw-spec';

const CROSS = [-3, -1.5, 0, 1.5, 3];
export function pfwFrame() {
  const rear = G.frameRear,
    front = G.frameFront,
    length = front - rear;
  return pfwAdopt([
    part('frame', [
      ...[-1, 1].map((s) =>
        box(rear, s * 1.16 - 0.07, 0.94, length, 0.14, 0.26, 0x313a30),
      ),
      ...[rear + 0.03, ...CROSS, front - 0.03].map((x) =>
        box(x - 0.055, -1.26, 0.99, 0.11, 2.52, 0.18, 0x42483b),
      ),
      ...[-1, 1].map((s) =>
        box(rear, s * 1.13 - 0.09, 1.18, length, 0.18, 0.045, 0x535846),
      ),
      box(rear + 0.15, -0.2, 0.98, length - 0.3, 0.4, 0.15, 0x333a30),
    ]),
    ...[-1, 1].map((end) =>
      part('end:' + end, beamFittings(end), point(end > 0 ? front : rear)),
    ),
    ...[-1, 1].map((side) => part('running-board:' + side, runningBoard(side))),
    part('ballast', ballast()),
    part('brake-rigging', rigging()),
  ]);
}
export const PFW_BOARD = { y: 1.4, depth: 0.28 };
function runningBoard(side: number) {
  const { z, thickness } = WAGON_END_STEP,
    { y, depth } = PFW_BOARD,
    top = z + thickness,
    rear = G.frameRear - 0.2,
    length = G.frameFront + 0.2 - rear;
  return [
    box(rear, side * y - depth / 2, z, length, depth, thickness, 0x4d5545),
    ...[rear + 0.25, ...CROSS, G.frameFront - 0.05].flatMap((x) => [
      tube(
        point(x, side * 1.3, 1.16),
        point(x, side * 1.3, top),
        0.024,
        0x3b4336,
      ),
      tube(
        point(x, side * (y - depth / 2), top),
        point(x, side * (y + depth / 2), top),
        0.02,
        0x3b4336,
      ),
    ]),
  ];
}
function ballast() {
  return [-1.5, 1.5].map((x) =>
    box(x - 0.45, -0.62, 0.76, 0.9, 1.24, 0.18, 0x2e332c),
  );
}
function rigging() {
  return [
    tube(point(-3.6, 0.2, 0.72), point(3.9, 0.2, 0.72), 0.024, 0x55584b),
    box(-0.4, -0.06, 0.7, 0.8, 0.12, 0.08, 0x353d31),
  ];
}

function beamFittings(end: number) {
  return endFittings(
    end,
    false,
    true,
    end > 0 ? { x: G.bodyFront - G.frameFront, y: 1.32 } : { x: 0, y: 1.28 },
  );
}
