import { point, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

const SEGMENTS = 24;

export function uprightRevolve(
  x: number,
  y: number,
  profile: [number, number][],
  color: number,
) {
  const ring = ([z, r]: [number, number]) =>
    Array.from({ length: SEGMENTS + 1 }, (_, i) => {
      const a = (i * 2 * Math.PI) / SEGMENTS;
      return point(x + Math.cos(a) * r, y + Math.sin(a) * r, z);
    });
  const rings = profile.map(ring);
  return [
    ...rings.slice(1).flatMap((upper, k) =>
      upper.slice(1).map((_, i) => {
        const lower = rings[k];
        const strip = [lower[i], lower[i + 1], upper[i + 1]];
        if (profile[k + 1][1]) strip.push(upper[i]);
        return surface(strip, color);
      }),
    ),
    ...(profile[profile.length - 1][1] > 0
      ? [surface(rings[rings.length - 1].slice(0, SEGMENTS), color)]
      : []),
  ];
}

export function lengthRevolve(
  x: number,
  y: number,
  z: number,
  profile: [number, number][],
  color: number,
) {
  const ring = ([dx, r]: [number, number]) =>
    Array.from({ length: SEGMENTS + 1 }, (_, i) => {
      const a = (i * 2 * Math.PI) / SEGMENTS;
      return point(x + dx, y + Math.cos(a) * r, z + Math.sin(a) * r);
    });
  const rings = profile.map(ring);
  return rings.slice(1).flatMap((outer, k) =>
    outer.slice(1).map((_, i) => {
      const inner = rings[k];
      const strip = [inner[i]];
      if (profile[k][1]) strip.push(inner[i + 1]);
      strip.push(outer[i + 1]);
      if (profile[k + 1][1]) strip.push(outer[i]);
      return surface(strip, color);
    }),
  );
}

export function sidePrism(
  profile: [number, number][],
  from: number,
  to: number,
  color: number,
) {
  const face = (y: number) => profile.map(([x, z]) => point(x, y, z));
  const near = face(from),
    far = face(to);
  return [
    surface([...near].reverse(), color),
    surface(far, color),
    ...near.map((p, i) => {
      const j = (i + 1) % near.length;
      return surface([p, near[j], far[j], far[i]], color);
    }),
  ];
}

export function doubleSided(points: Vec3[], outer: number, inner: number) {
  return [surface(points, outer), surface([...points].reverse(), inner)];
}
