import { point, placeAssembly } from './modular/assembly';
import { rockFace, rockOf, variation } from './bulk-surface';
import { wicker } from './fish-basket';
import type { BulkLoad } from './cargo-bed';
import type { shovelSite } from './bulk-shoveling';

export function mound(load: BulkLoad, w: number, d: number, h: number) {
  const rock = rockOf(load);
  const ring = (r: number, z: number) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8;
      const f = r * (0.9 + 0.15 * variation(i));
      return point(
        w * f * Math.cos(a),
        d * f * Math.sin(a),
        z * (0.89 + 0.21 * variation(i + 31)),
      );
    });
  const rings = [ring(1, 0), ring(0.61, h * 0.47), ring(0.2, h * 0.95)];
  return [
    rockFace(rock, rings[2]),
    ...rings.slice(1).flatMap((b, i) =>
      rings[i].flatMap((p, k) => {
        const j = (k + 1) % b.length;
        return [
          rockFace(rock, [p, rings[i][j], b[k]]),
          rockFace(rock, [b[k], rings[i][j], b[j]]),
        ];
      }),
    ),
  ];
}

export function unloadingPile(
  site: NonNullable<ReturnType<typeof shovelSite>>,
  fill: number,
) {
  const origin = point(site.base.x + 0.26, 2.38);
  const heap = mound(
    site.load,
    0.68 + 0.18 * fill,
    0.46 + 0.15 * fill,
    0.32 + 0.28 * fill,
  );
  const baskets = filledBaskets(site.load);
  return placeAssembly(
    {
      id: 'gang:bulk',
      parts: [{ id: 'pile', origin, shapes: heap }, ...baskets],
    },
    {},
  );
}

function filledBaskets(load: BulkLoad) {
  return [-1.61, -2.17].map((x, i) => ({
    id: 'basket:' + i,
    origin: point(x, 2.28 + i * 0.15),
    yaw: Math.PI / 2 + (i ? 0.12 : -0.14),
    shapes: [
      ...wicker(),
      ...mound(load, 0.3, 0.205, i ? 0.045 : 0.14).map((s) => ({
        ...s,
        points: s.points.map((p) => point(p.x, p.y, p.z + 0.35)),
      })),
    ],
  }));
}
