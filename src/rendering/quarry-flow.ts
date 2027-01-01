import { point as p, type Vec3, type PlacedPart } from './modular/assembly';
import { surface } from './platform-primitives';
import { GRAVEL, variation, rockOf } from './bulk-surface';
import { OVERHEAD_CLEARANCE } from './quarry-overhead-model';
import type { QuarryLoadingFrame } from './quarry-overhead-state';

type Mineral = 'gravel' | 'limestone' | 'quicklime';
function chip(x: number, y: number, z: number, r: number, c: number) {
  const a = p(x - r, y - r * 0.68, z),
    b = p(x + r, y - r * 0.5, z + r * 0.21),
    d = p(x, y + r, z - r * 0.5);
  const top = p(x + r * 0.26, y, z + r),
    bottom = p(x - r * 0.12, y, z - r);
  return [
    [a, b, top],
    [b, d, top],
    [d, a, top],
    [b, a, bottom],
    [d, b, bottom],
    [a, d, bottom],
  ].map((face) => surface(face, c));
}
function clusters(kind: Mineral) {
  const color = rockOf(kind).color;
  const colors = [color - 0x121212, color + 0x101010, color - 0x202020, color];
  return Array.from({ length: 8 }, (_, i) => {
    const r = kind === 'gravel' ? 0.076 : 0.045;
    return [
      ...chip(0, 0, 0, r, colors[i % 4]),
      ...chip(r * 1.3, 0, r * 0.9, r * 0.78, colors[(i + 2) % 4]),
      ...chip(0, r * 1.35, -r, r * 0.7, colors[(i + 1) % 4]),
    ];
  });
}
const chips = {
  gravel: clusters('gravel'),
  limestone: clusters('limestone'),
  quicklime: clusters('quicklime'),
};
const origin = p();
const grains = Array.from({ length: 74 }, (_, i) => ({
  x: Math.cos(i * 2.4) * (0.03 + variation(i) * 0.165),
  y: Math.sin(i * 2.4) * (0.03 + variation(i) * 0.165),
  phase: (i + variation(i + 44)) / 74,
  id: 'fall:' + i,
}));
function core(end: Vec3, width: number) {
  const ring = (q: Vec3, r: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const a = (i * Math.PI * 2) / 7;
      return p(q.x + r * Math.cos(a), q.y + r * Math.sin(a), q.z);
    });
  const start = ring(p(0, 0, OVERHEAD_CLEARANCE), width * 0.23);
  const bottom = ring(end, width * 0.14);
  return start.map((a, i) => {
    const j = (i + 1) % 7;
    return surface(
      [a, start[j], bottom[j], bottom[i]],
      GRAVEL.color,
      GRAVEL.material,
    );
  });
}
export function quarryFlow(
  frame: QuarryLoadingFrame,
  target: Vec3,
  detail: boolean,
): PlacedPart[] {
  if (frame.flow <= 0) return [];
  const end = p(target.x, target.y, target.z + 1.14 * frame.delivered);
  const width = Math.sqrt(frame.flow);
  if (detail)
    return mineralStream(
      'gravel',
      p(0, 0, OVERHEAD_CLEARANCE),
      end,
      frame.time,
      width,
    );
  const parts: PlacedPart[] = [
    {
      id: 'flow',
      position: origin,
      origin,
      angle: 0,
      shapes: core(end, width),
    },
  ];

  return parts;
}

export function mineralStream(
  kind: Mineral,
  start: Vec3,
  end: Vec3,
  time: number,
  width: number,
) {
  const speed = start.z > 6 ? 1 : start.z > 4 ? 1.15 : 1.9;
  const count = start.z > 6 ? 74 : start.z > 4 ? 52 : 24;
  const parts: PlacedPart[] = [];
  for (let i = 0; i < count; i++) {
    const grain = grains[i],
      t = (time * speed + (grain.phase * 74) / count) % 1;
    const f = t * t;
    const r = width * (0.78 + 0.35 * f);
    const position = p(
      start.x + (end.x - start.x) * f + r * grain.x,
      start.y + (end.y - start.y) * f + r * grain.y,
      start.z + (end.z - start.z) * f,
    );
    parts.push({
      id: i === 0 ? 'stream' : grain.id,
      origin,
      position,
      angle: i * 2.4 + t * 4,
      shapes: chips[kind][i % 8],
    });
  }
  return parts;
}
