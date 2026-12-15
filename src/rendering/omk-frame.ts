import { wagonDoorStep } from './goods-wagon-steps';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { OMK, omkPart } from './omk-geometry';

export function omkFrame(chassis = false) {
  return [
    omkPart('frame', frameShapes()),
    ...[-1, 1].map((end) =>
      omkPart(
        `end:${end}`,
        endFittings(
          end,
          end > 0,
          end < 0,
          chassis ? 'none' : { x: -0.05, y: 1.21 },
        ),
        point(end < 0 ? OMK.frameStart : OMK.frameEnd),
      ),
    ),
    ...[-1, 1].map((side) =>
      omkPart(`door-step:${side}`, wagonDoorStep(1.3, side, 1.5)),
    ),
    omkPart('brake-rigging', [
      tube(point(-2.5, 0.2, 0.72), point(3.9, 0.2, 0.72), 0.024, 0x55584b),
      box(-0.4, -0.06, 0.7, 0.8, 0.12, 0.08, 0x353d31),
      tube(point(0, 0.2, 0.74), point(0, 0, 0.74), 0.024, 0x55584b),
      ...[-0.25, 0.25].map((x) =>
        tube(point(x, 0, 0.75), point(x, 0, 1.04), 0.024, 0x3c4436),
      ),
    ]),
  ];
}
function frameShapes() {
  const length = OMK.frameEnd - OMK.frameStart;
  return [
    ...[-1, 1].flatMap((side) => [
      box(
        OMK.frameStart,
        side * 1.13 - 0.07,
        0.96,
        length,
        0.14,
        0.25,
        0x313a30,
      ),
      box(
        OMK.frameStart,
        side * 1.13 - 0.1,
        1.18,
        length,
        0.2,
        0.045,
        0x535846,
      ),
    ]),
    ...[-3.35, -2, 0, 2, 3.35, 4.02].map((x) =>
      box(x - 0.055, -1.23, 1.03, 0.11, 2.46, 0.17, 0x42483b),
    ),
    box(-3.3, -0.2, 0.99, length - 0.2, 0.4, 0.14, 0x333a30),
  ];
}
