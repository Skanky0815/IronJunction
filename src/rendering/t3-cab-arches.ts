import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { T3, T3_CAB as CAB } from './t3-spec';

export function t3CabArches(y: number) {
  return [-1, 1].flatMap((end) =>
    Array.from({ length: 10 }, (_, i) => archSegment(y, end, i)).flat(),
  );
}
function archSegment(y: number, end: number, i: number) {
  const a = i / 10,
    b = (i + 1) / 10;
  const x = (t: number) => archStart(end) + t * 0.18;
  const h = (t: number) =>
    3.05 + 0.18 * Math.sqrt(Math.max(0, 1 - (end < 0 ? 1 - t : t) ** 2));
  return [
    ...[-1, 1].map((side) => {
      const points = [
        point(x(a), y + side * 0.036, h(a)),
        point(x(b), y + side * 0.036, h(b)),
        point(x(b), y + side * 0.036, 3.23),
        point(x(a), y + side * 0.036, 3.23),
      ];
      if (end < 0 && b === 1) points.splice(2, 1);
      if (end > 0 && a === 0) points.pop();
      return surface(side > 0 ? points.reverse() : points, T3.green);
    }),
    tube(
      point(x(a), y + Math.sign(y) * 0.043, h(a)),
      point(x(b), y + Math.sign(y) * 0.043, h(b)),
      0.013,
      T3.greenLight,
    ),
  ];
}

function archStart(end: number) {
  return end < 0 ? CAB.doorRear : CAB.doorFront - 0.18;
}
