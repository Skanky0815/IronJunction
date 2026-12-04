import { t11BunkerRear } from './t11-bunker-profile';
import { point } from './modular/assembly';
import { box } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { tiltT11Part } from './t11-hinge';
import { t11WaterLid } from './t11-water-lid';
import { t11Opening, T11_REST } from './t11-motion';
import type { T11Motion } from './t11-motion';

export function t11Hatches(motion: T11Motion = T11_REST) {
  return [
    ...[-1, 1].map((s) => t11WaterLid(s, motion.water)),
    coalLid(motion.coal),
    sandLid(motion.sand),
  ];
}
function coalLid(opening: number) {
  const length = T11.cabRear - t11BunkerRear(T11.bunkerTopZ);
  return tiltT11Part(
    t11Part(
      'hatch:coal',
      [
        box(
          -length,
          -T11.rearFrameHalfWidth,
          0,
          length,
          T11.rearFrameHalfWidth * 2,
          0.045,
          T11.green,
        ),
      ],
      point(T11.cabRear, 0, T11.bunkerTopZ),
    ),
    'y',
    t11Opening(opening) * 1.35,
  );
}
function sandLid(opening: number) {
  return tiltT11Part(
    t11Part(
      'hatch:sand',
      [box(-0.67, -0.34, 0, 0.67, 0.68, 0.045, T11.green)],
      point(0.26 + T11.sandBoxShiftX, 0, 3.53 + T11.boilerLift),
    ),
    'y',
    t11Opening(opening) * 1.35,
  );
}
