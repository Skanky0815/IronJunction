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
) {
  const colors = sackColors[kind];
  return [0, 1].flatMap((k) => {
    const cx = x + k * 0.08,
      z = height + k * 0.34;
    const ring = (scale: number, h: number) => sackRing(cx, y, z + h, scale);
    const belly = ring(1, 0.16),
      top = ring(0.75, 0.34),
      bottom = ring(0.78, 0);
    return [
      ...(kind === 'grain' && k === 1
        ? grainTop(top)
        : [surface(top, colors[0])]),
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
