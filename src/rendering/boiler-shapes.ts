import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
export function handwheel(x: number, z: number, color: number) {
  const wheel = x + 0.04,
    r = 0.17,
    rim = Array.from({ length: 17 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      return point(wheel, Math.cos(a) * r, z + Math.sin(a) * r);
    });
  return [
    tube(point(x - 0.02, 0, z), point(wheel + 0.03, 0, z), 0.035, color),
    ...rim.slice(1).map((p, i) => tube(rim[i], p, 0.018, color)),
    ...[0, 1].map((i) => {
      const a = (i * Math.PI) / 2;
      const c = r * Math.cos(a),
        d = r * Math.sin(a);
      return tube(
        point(wheel, -c, z - d),
        point(wheel, c, z + d),
        0.012,
        color,
      );
    }),
  ];
}

export function revolve(
  x: number,
  z: number,
  profile: [number, number][],
  color: number,
) {
  const ring = (dx: number, r: number) =>
    Array.from({ length: 25 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return point(x + dx, Math.cos(a) * r, z + Math.sin(a) * r);
    });
  const rings = profile.map(([dx, r]) => ring(dx, r));
  return rings.slice(1).flatMap((outer, k) =>
    outer.slice(1).map((_, i) => {
      const inner = rings[k];
      return surface([inner[i], inner[i + 1], outer[i + 1], outer[i]], color);
    }),
  );
}
