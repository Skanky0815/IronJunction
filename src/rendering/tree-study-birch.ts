import { point } from './modular/assembly';
import type { Part, Surface, Vec3 } from './modular/assembly';

const blend = (a: Vec3, b: Vec3, t: number) =>
  point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
export function birchBark(shapes: Part['shapes']): Part['shapes'] {
  const white = shapes.map((s) => ({
    ...s,
    color: 0xefeee6,
    material: undefined,
  }));
  const scars = shapes.flatMap((s, i) =>
    s.kind === 'surface' && i % 5 !== 0
      ? [barkScar(s, i, 0), barkScar(s, i, 1), barkScar(s, i, 2)]
      : [],
  );
  return [...white, ...scars];
}
function barkScar(shape: Surface, i: number, band: number): Surface {
  const [a, b, c, d] = shape.points;
  const sector = i % 16,
    level = Math.floor(i / 16);
  const t = 0.12 + band * 0.27 + 0.045 * Math.sin(sector * 0.8 + level);
  const height = 0.09 + 0.13 * (0.5 + 0.5 * Math.sin(sector * 0.7 + band));
  const h = Math.min(0.19, height / Math.max(0.1, d.z - a.z));
  const left = blend(a, b, 0.04),
    right = blend(a, b, 0.96);
  const upperLeft = blend(d, c, 0.04),
    upperRight = blend(d, c, 0.96);
  return {
    kind: 'surface',
    color: band === 1 ? 0x343632 : 0x494941,
    points: [
      blend(left, upperLeft, t),
      blend(right, upperRight, t + h * 0.15),
      blend(right, upperRight, t + h),
      blend(left, upperLeft, t + h * 0.7),
    ],
  };
}
