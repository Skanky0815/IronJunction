import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 } from './t11-spec';

export function t11SmokeboxDoor(scale = 1) {
  const boltCircle = 0.65 * scale;
  return [
    tube(
      point(4.5, 0, T11.boilerZ),
      point(4.555, 0, T11.boilerZ),
      0.68 * scale,
      T11.black,
    ),
    tube(
      point(4.555, 0, T11.boilerZ),
      point(4.59, 0, T11.boilerZ),
      0.59 * scale,
      T11.black,
    ),
    ...Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12,
        y = boltCircle * Math.cos(a),
        z = T11.boilerZ + boltCircle * Math.sin(a);
      return tube(point(4.555, y, z), point(4.577, y, z), 0.013, T11.steel);
    }),
    ...[2.15, 2.66].map((z) =>
      box(4.58, 0.44 * scale, z - 0.025, 0.055, 0.22 * scale, 0.05, T11.black),
    ),
    ...handle(),
  ];
}
function handle() {
  const z = T11.boilerZ;
  const at = (a: number) =>
    point(4.64, 0.09 * Math.cos(a), z + 0.09 * Math.sin(a));
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      tube(
        at((i * Math.PI) / 8),
        at(((i + 1) * Math.PI) / 8),
        0.012,
        T11.steel,
      ),
    ),
    ...[0, 1, 2].map((i) =>
      tube(point(4.64, 0, z), at((i * Math.PI * 2) / 3), 0.011, T11.steel),
    ),
    tube(point(4.59, 0, z), point(4.66, 0, z), 0.025, T11.black),
    tube(point(4.66, 0, z), point(4.66, 0.17, 2.35), 0.018, T11.black),
  ];
}
