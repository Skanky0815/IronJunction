import { point as p, type Vec3 } from './modular/assembly';
import { LOCO_PAINT } from './loco-paint';
import { surface } from './platform-primitives';

type Outline = (inset: number) => [number, number][];

export function paintedBorder(s: number, y: number, outline: Outline) {
  return saxonBorder(s, (d, lift) =>
    outline(d).map(([x, z]) => p(x, s * (y + lift), z)),
  );
}

export function saxonBorder(
  s: number,
  path: (inset: number, lift: number) => Vec3[],
) {
  const loop = (d: number) => path(d, d === 0.061 ? 0.008 : 0);
  const band = (outside: number, inside: number, color: number) => {
    const a = loop(outside),
      b = loop(inside);
    return a.map((v, i) => {
      const j = (i + 1) % a.length;
      const face = [v, a[j], b[j], b[i]];
      return surface(s > 0 ? face : face.reverse(), color);
    });
  };
  return [
    ...band(0, 0.055, LOCO_PAINT.black),
    ...band(0.055, 0.061, 0xd8462e),
    ...band(0.061, 0.067, 0xd8462e),
  ];
}

export function lining(
  s: number,
  x: number,
  l: number,
  z: number,
  h: number,
  y: number,
) {
  return paintedBorder(s, y, (d) => [
    [x + d, z + d],
    [x + d, z + h - d],
    [x + l - d, z + h - d],
    [x + l - d, z + d],
  ]);
}
