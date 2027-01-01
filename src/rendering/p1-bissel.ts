import { G3 as c } from './g3-spec';
import { point } from './modular/assembly';
import { flatRod } from './flat-rod';
import { box } from './platform-primitives';

export function bisselFrame(x: number) {
  return [-1, 1].flatMap((s) => [
    box(x - 0.18, s * 0.52 - 0.09, 0.36, 0.36, 0.18, 0.33, c.red),
    flatRod(
      point(x, s * 0.52, 0.51),
      point(x - 1.11, s * 0.06, 0.64),
      0.065,
      c.darkRed,
    ),
    box(x - 1.17, s * 0.27 - 0.27, 0.59, 0.15, 0.54, 0.14, c.red),
  ]);
}
