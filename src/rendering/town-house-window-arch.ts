import { point, type Part } from './modular/assembly';
import { surface } from './platform-primitives';

export const windowArchHeight = (x: number, w: number, h: number) =>
  h - 0.19 + 0.19 * Math.sin(Math.PI * (x / w + 0.5));

export function windowArchFrame(w: number, h: number): Part['shapes'] {
  return Array.from({ length: 8 }, (_, i) => {
    const x = -w / 2 + (w * i) / 8,
      nx = x + w / 8;
    return surface(
      [
        point(x, 0.06, windowArchHeight(x, w, h) - 0.04),
        point(nx, 0.06, windowArchHeight(nx, w, h) - 0.04),
        point(nx, 0.06, windowArchHeight(nx, w, h) + 0.045),
        point(x, 0.06, windowArchHeight(x, w, h) + 0.045),
      ],
      0xe4dfcd,
      'stationPaint',
    );
  });
}

export function windowArchCorners(
  w: number,
  h: number,
  color: number,
): Part['shapes'] {
  return Array.from({ length: 8 }, (_, i) => {
    const x = -w / 2 + (w * i) / 8,
      nx = x + w / 8;
    return surface(
      [
        point(x, 0.075, windowArchHeight(x, w, h) + 0.045),
        point(nx, 0.075, windowArchHeight(nx, w, h) + 0.045),
        point(nx, 0.075, h + 0.05),
        point(x, 0.075, h + 0.05),
      ],
      color,
      'townPlaster',
    );
  });
}
