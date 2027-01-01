import { S102 } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';

export function drillingDoor(spec = S102) {
  const { doorX: x, boilerZ: z } = spec;
  const at = (d: number, y = 0, h = 0) => point(x + d, y, z + h);
  return g3Part('smokebox-door', [
    tube(at(0.019), at(0.076), 0.83, c.black),
    tube(at(0.076), at(0.121), 0.728, c.black),
    ...Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12,
        y = 0.793 * Math.cos(a),
        h = 0.793 * Math.sin(a);
      return tube(at(0.076, y, h), at(0.101, y, h), 0.014, c.black);
    }),
    tube(at(0.121), at(0.221), 0.051, c.black),
    tube(at(0.221, -0.15), at(0.221, 0.15), 0.021, c.steel),
    ...[-0.3, 0.3].flatMap((h) => [
      box(x + 0.078, 0.46, z + h - 0.027, 0.072, 0.31, 0.054, c.black),
      tube(
        at(0.108, 0.77, h - 0.069),
        at(0.108, 0.77, h + 0.069),
        0.037,
        c.black,
      ),
    ]),
  ]);
}
