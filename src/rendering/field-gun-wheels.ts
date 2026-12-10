import { point, type Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { FIELD_GUN as G } from './field-gun-spec';

const SEGMENTS = 20;
const SPOKES = 12;

function ringTubes(
  at: (a: number, r: number) => Vec3,
  radius: number,
  thickness: number,
  color: number,
) {
  const step = (2 * Math.PI) / SEGMENTS;
  return Array.from({ length: SEGMENTS }, (_, i) =>
    tube(at(i * step, radius), at((i + 1) * step, radius), thickness, color),
  );
}

export function fieldGunWheel(side: number) {
  const y = side * G.wheelY,
    z = G.axleZ,
    r = G.wheelRadius;
  const at = (a: number, radius: number) =>
    point(Math.cos(a) * radius, y, z + Math.sin(a) * radius);
  return [
    ...ringTubes(at, r - 0.04, 0.045, G.paint),
    ...ringTubes(at, r - 0.008, 0.02, G.steel),
    ...Array.from({ length: SPOKES }, (_, i) => {
      const a = (i * 2 * Math.PI) / SPOKES;
      return tube(at(a, 0.1), at(a, r - 0.07), 0.024, G.paint);
    }),
    tube(point(0, y - 0.11, z), point(0, y + 0.11, z), 0.1, G.dark),
    tube(
      point(0, y + side * 0.11, z),
      point(0, y + side * 0.16, z),
      0.06,
      G.steel,
    ),
  ];
}

export function fieldGunAxle() {
  return [
    tube(
      point(0, -G.wheelY - 0.12, G.axleZ),
      point(0, G.wheelY + 0.12, G.axleZ),
      0.05,
      G.dark,
    ),
  ];
}
