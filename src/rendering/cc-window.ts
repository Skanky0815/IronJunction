import { coachWindow } from './compartment-coach-windows';
import { point } from './modular/assembly';

export function ccWindow(
  x: number,
  side: number,
  width: number,
  frosted = false,
) {
  return coachWindow(x, side, width, frosted).map((s, i) =>
    i === 0
      ? {
          ...s,
          from: point(x, s.from.y, 2.09),
          size: point(width, s.size.y, 0.94),
        }
      : s,
  );
}
