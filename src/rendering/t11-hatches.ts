import { hagansLid } from './t15-cab';
import { t141Lid } from './t141-model';
import { t14Lid } from './t14-cab';
import { t8CoalLids } from './t8-coal';
import { cabExtension, T20_COAL } from '../shared/t11-geometry';
import { t11BunkerRear } from './t11-bunker-profile';
import { point } from './modular/assembly';
import { box } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { tiltT11Part } from './t11-hinge';
import { t11WaterLid } from './t11-water-lid';
import { t11Opening, T11_REST } from './t11-motion';
import type { T11Motion } from './t11-motion';

export function t11Hatches(motion: T11Motion = T11_REST, key = 't11') {
  return [
    ...[-1, 1].map((s) => t11WaterLid(s, motion.water)),
    ...(key === 't15'
      ? [hagansLid(motion.coal)]
      : key === 't141'
        ? [t141Lid(motion.coal)]
        : key === 't8'
          ? t8CoalLids(motion.coal)
          : key === 't14'
            ? [t14Lid(motion.coal)]
            : [coalLid(motion.coal, key)]),
    sandLid(motion.sand),
    ...(key === 't141' || key === 't15' ? [sandLid(motion.sand, true)] : []),
  ];
}
function coalLid(opening: number, key: string) {
  const { front, rear, top, half } =
    key === 't20'
      ? T20_COAL
      : {
          front: T11.cabRear - cabExtension(key),
          rear: t11BunkerRear(T11.bunkerTopZ),
          top: T11.bunkerTopZ,
          half: T11.rearFrameHalfWidth,
        };
  const length = front - rear;
  return tiltT11Part(
    t11Part(
      'hatch:coal',
      [box(-length, -half, 0, length, half * 2, 0.045, T11.black)],
      point(front, 0, top),
    ),
    'y',
    t11Opening(opening) * 1.35,
  );
}
function sandLid(opening: number, front = false) {
  return tiltT11Part(
    t11Part(
      front ? 'hatch:sand:front' : 'hatch:sand',
      [box(-0.67, -0.34, 0, 0.67, 0.68, 0.045, T11.green)],
      front
        ? point(2.435, 0, 4.025)
        : point(0.26 + T11.sandBoxShiftX, 0, 3.53 + T11.boilerLift),
    ),
    'y',
    t11Opening(opening) * 1.35,
  );
}
