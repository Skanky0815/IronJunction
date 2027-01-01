import { flatRod } from './flat-rod';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { T11 } from './t11-spec';
import type { T11_MOTION } from './t11-kinematics';
export function wheelCranks(
  s: number,
  pins: ReturnType<typeof point>[],
  g: typeof T11_MOTION,
) {
  return pins.flatMap(({ x, z }, i) => [
    flatRod(
      point(g.axles[i], s * 0.92, g.radius),
      point(x, s * 0.92, z),
      0.095,
      T11.red,
    ),
    tube(point(x, s * 0.865, z), point(x, s * 1.045, z), 0.084, T11.darkRed),
    tube(
      point(x, s * 1.14, z),
      point(x, s * (i === 1 ? 1.21 : 1.17), z),
      0.059,
      T11.gearSteel,
    ),
  ]);
}
