import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3CabArches(y: number) {
  return [-1, 1]
    .flatMap((end) =>
      Array.from({ length: 10 }, (_, i) => {
        const a = i / 10,
          b = (i + 1) / 10;
        const x = (t: number) => (end < 0 ? -3.11 : -2.31) + t * 0.23;
        const h = (t: number) =>
          3 + 0.23 * Math.sqrt(Math.max(0, 1 - (end < 0 ? 1 - t : t) ** 2));
        return [
          ...[-1, 1].map((side) => {
            const points = [
              point(x(a), y + side * 0.036, h(a)),
              point(x(b), y + side * 0.036, h(b)),
              point(x(b), y + side * 0.036, 3.23),
              point(x(a), y + side * 0.036, 3.23),
            ];
            return surface(side > 0 ? points.reverse() : points, T3.green);
          }),
          tube(
            point(x(a), y + Math.sign(y) * 0.043, h(a)),
            point(x(b), y + Math.sign(y) * 0.043, h(b)),
            0.013,
            T3.greenLight,
          ),
        ];
      }),
    )
    .flat();
}
