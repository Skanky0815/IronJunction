import { endFittings } from './goods-wagon-frame';
import { point, type Vec3, type MaterialKind } from './modular/assembly';
import { surface } from './platform-primitives';
export function solidPanel(
  points: Vec3[],
  inset: Vec3,
  color: number,
  material?: MaterialKind,
) {
  const inner = points.map((p) =>
    point(p.x + inset.x, p.y + inset.y, p.z + inset.z),
  );
  return [
    surface(points, color, material),
    surface(inner.toReversed(), color, material),
    ...points.map((p, i) => {
      const j = (i + 1) % points.length;
      return surface([points[j], p, inner[i], inner[j]], color, material);
    }),
  ];
}
export function profileRibbon(
  stations: number[],
  low: (x: number) => number,
  high: (x: number) => number,
  z: number,
  height: number,
  color: number,
  material?: MaterialKind,
) {
  return stations.slice(1).flatMap((b, i) => {
    const a = stations[i];
    return solidPanel(
      [
        point(a, low(a), z),
        point(b, low(b), z),
        point(b, high(b), z),
        point(a, high(a), z),
      ],
      point(0, 0, -height),
      color,
      material,
    );
  });
}

export function profileEndFittings(
  end: number,
  halfWidth: number,
  steps = true,
) {
  return endFittings(end, false, steps, { x: -0.08, y: halfWidth - 0.18 }).map(
    (s, i) =>
      i === 0 && s.kind === 'box'
        ? {
            ...s,
            from: { ...s.from, y: -halfWidth },
            size: { ...s.size, y: 2 * halfWidth },
          }
        : s,
  );
}
