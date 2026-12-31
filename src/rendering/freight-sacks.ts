import type { Commodity } from '../shared/economy-types';
import { point, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

function sackRing(cx: number, y: number, z: number, scale: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return point(
      cx + Math.cos(a) * 0.55 * scale,
      y + Math.sin(a) * 0.36 * scale,
      z,
    );
  });
}
const sackColors = {
  malt: [0xd6ac6c, 0x936439, 0xba864b],
  flour: [0xfff3d9, 0xcac0a6, 0xe8ddc4],
  sugar: [0xf8e2c6, 0xb89c7e, 0xdcc4a5],
  salt: [0xd2d8d1, 0x939d9b, 0xb2bfbd],
  mixed: [0xc0ad87, 0xa48e6b, 0xbba581],
  potatoes: [0xae865b, 0x806044, 0x986f49],
  grain: [0xe3d5af, 0xb3a081, 0xd1c19e],
};

export type SackKind = keyof typeof sackColors;

export function freightSacks(
  x: number,
  y: number,
  height: number,
  kind: SackKind = 'mixed',
  layers = 2,
) {
  const colors = sackColors[kind];
  return Array.from({ length: layers }, (_, k) => k).flatMap((k) => {
    const cx = x + (k % 2) * 0.08,
      z = height + k * 0.34;
    const ring = (scale: number, h: number) => sackRing(cx, y, z + h, scale);
    const belly = ring(1, 0.16),
      top = ring(0.75, 0.34),
      bottom = ring(0.78, 0);
    return [
      ...(kind === 'grain' && k === layers - 1
        ? grainTop(top)
        : [surface(top, colors[0])]),
      ...sackPrint(kind, bottom, belly, top),
      ...belly.flatMap((p, i) => {
        const j = (i + 1) % 8;
        return [
          surface([bottom[i], bottom[j], belly[j], p], colors[1]),
          surface([p, belly[j], top[j], top[i]], colors[2]),
        ];
      }),
    ];
  });
}

function grainTop(top: Vec3[]) {
  const edge = (a: number, b: number) =>
    point(
      top[a].x + (top[b].x - top[a].x) * 0.2,
      top[a].y + (top[b].y - top[a].y) * 0.2,
      top[a].z,
    );
  const a = edge(2, 1),
    b = edge(2, 3),
    c = edge(6, 5),
    d = edge(6, 7);
  const color = sackColors.grain[0];
  return [
    surface([top[0], top[1], a, d, top[7]], color),
    surface([a, top[2], b, c, top[6], d], 0x8c4033),
    surface([b, top[3], top[4], top[5], c], color),
  ];
}

const prints: Partial<Record<SackKind, [number, number[]]>> = {
  malt: [0x67351f, [0.34]],
  flour: [0x285485, [0.12, 0.42]],
  sugar: [0xa33836, [0.14]],
  salt: [0x215753, [0.12, 0.4, 0.68]],
};

function sackPrint(kind: SackKind, bottom: Vec3[], belly: Vec3[], top: Vec3[]) {
  const print = prints[kind];
  if (!print) return [];
  const [color, offsets] = print;
  return [-1, 1].flatMap((side) =>
    offsets.flatMap((offset) => {
      const path = (t: number) =>
        [bottom, belly, top, top, belly, bottom].map((ring, i) => {
          const j = i < 3 ? 2 : 6;
          const a = ring[j],
            b = ring[j + (j === 2 ? -side : side)];
          return point(
            a.x + t * (b.x - a.x),
            a.y + t * (b.y - a.y) + (j === 2 ? 0.004 : -0.004),
            a.z + (ring === top ? 0.004 : 0),
          );
        });
      const a = path(offset),
        b = path(offset + (kind === 'malt' ? 0.28 : 0.14));
      return a
        .slice(1)
        .map((p, i) => surface([a[i], b[i], b[i + 1], p], color));
    }),
  );
}

const sackKinds: Partial<Record<Commodity, SackKind>> = {
  Kartoffeln: 'potatoes',
  Getreidesäcke: 'grain',
  Mehl: 'flour',
  Salz: 'salt',
  Malz: 'malt',
  Zucker: 'sugar',
};
export const sackFor = (cargo: Commodity) => sackKinds[cargo];

export function carryingSack(x: number, y: number, z: number, kind: SackKind) {
  return freightSacks(0, 0, 0, kind, 1).map((s) => ({
    ...s,
    points: s.points.map((p) => point(x + p.x * 0.67, y + p.y * 0.76, z + p.z)),
  }));
}
