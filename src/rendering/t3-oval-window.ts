import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { T3 } from './t3-spec';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const CORNER = Math.atan2(0.45, 0.36);
const ANGLES = [
  ...Array.from({ length: 32 }, (_, i) => (i * Math.PI) / 16),
  CORNER,
  Math.PI - CORNER,
  Math.PI + CORNER,
  2 * Math.PI - CORNER,
].sort((a, b) => a - b);
export function ovalLining(x: number, y: number, z: number, color: number) {
  const p = ovalPoint(x, y, z);
  return ANGLES.map((a, i) => {
    const b = ANGLES[(i + 1) % ANGLES.length];
    return surface(
      [p(a, true), p(b, true), p(b, false), p(a, false)],
      color,
      'iron',
    );
  });
}
export function t3OvalWindow(x: number, y: number, z: number) {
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
        T3.glass,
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
      return surface(side < 0 ? points.reverse() : points, T3.green);
    }),
    surface(
      [
        p(a, false, 0.035),
        p(b, false, 0.035),
        p(b, false, -0.035),
        p(a, false, -0.035),
      ],
      T3.black,
    ),
  ];
}

function ovalPoint(x: number, y: number, z: number) {
  return (a: number, outer: boolean, dx = 0) => {
    const scale = outer
      ? Math.min(0.36 / Math.abs(Math.cos(a)), 0.45 / Math.abs(Math.sin(a)))
      : 1;
    return point(
      x + dx,
      y + Math.cos(a) * (outer ? scale : 0.215),
      z + Math.sin(a) * (outer ? scale : 0.345),
    );
  };
}
