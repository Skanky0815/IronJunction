import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { T11 } from './t11-spec';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const CORNER = Math.atan2(0.36, 0.288);
const ANGLES = [
  ...Array.from({ length: 32 }, (_, i) => (i * Math.PI) / 16),
  CORNER,
  Math.PI - CORNER,
  Math.PI + CORNER,
  2 * Math.PI - CORNER,
].sort((a, b) => a - b);
export function t11OvalWindow(x: number, y: number, z: number) {
  const p = ovalPoint(x, y, z);
  return [
    ...ANGLES.flatMap((a, i) =>
      windowSegment(p, a, ANGLES[(i + 1) % ANGLES.length]),
    ),
    ...[-0.037, 0.037].flatMap((dx) =>
      ANGLES.map((a, i) =>
        tube(
          p(a, false, dx),
          p(ANGLES[(i + 1) % ANGLES.length], false, dx),
          0.015,
          0xa7a17c,
        ),
      ),
    ),
    ...[-1, 1].map((side) => ({
      ...surface(
        (side > 0 ? ANGLES : [...ANGLES].reverse()).map((a) =>
          p(a, false, side * 0.008),
        ),
        T11.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    })),
  ];
}
function windowSegment(
  p: (a: number, outer: boolean, dx?: number) => ReturnType<typeof point>,
  a: number,
  b: number,
) {
  return [
    ...[-1, 1].map((side) => {
      const points = [
        p(a, true, side * 0.035),
        p(b, true, side * 0.035),
        p(b, false, side * 0.035),
        p(a, false, side * 0.035),
      ];
      return surface(side < 0 ? points.reverse() : points, T11.green);
    }),
    surface(
      [
        p(a, false, 0.035),
        p(b, false, 0.035),
        p(b, false, -0.035),
        p(a, false, -0.035),
      ],
      T11.black,
    ),
  ];
}

function ovalPoint(x: number, y: number, z: number) {
  return (a: number, outer: boolean, dx = 0) => {
    const scale = outer
      ? Math.min(0.288 / Math.abs(Math.cos(a)), 0.36 / Math.abs(Math.sin(a)))
      : 1;
    return point(
      x + dx,
      y + Math.cos(a) * (outer ? scale : 0.172),
      z + Math.sin(a) * (outer ? scale : 0.276),
    );
  };
}
