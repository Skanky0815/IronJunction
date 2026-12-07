import { point, type Part, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';
export function flatWagonSpokes(side: number): Part['shapes'] {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const at = (radius: number, angle: number) =>
      point(
        radius * Math.cos(angle),
        side * 0.75,
        0.5 + radius * Math.sin(angle),
      );
    const hub = at(0.09, a),
      fork = at(0.27, a);
    return [
      ...strip(hub, fork),
      ...[-1, 1].flatMap((s) => strip(fork, at(0.41, a + s * 0.15))),
    ];
  }).flat();
}
function strip(a: Vec3, b: Vec3): Part['shapes'] {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const l = Math.hypot(dx, dz),
    w = 0.014;
  const outline = [
    point(a.x - (dz / l) * w, a.y, a.z + (dx / l) * w),
    point(b.x - (dz / l) * w, b.y, b.z + (dx / l) * w),
    point(b.x + (dz / l) * w, b.y, b.z - (dx / l) * w),
    point(a.x + (dz / l) * w, a.y, a.z - (dx / l) * w),
  ];
  const front = outline.map((p) => point(p.x, p.y + 0.018, p.z));
  const back = outline.map((p) => point(p.x, p.y - 0.018, p.z));
  return [
    surface(front, 0x343b34),
    surface([...back].reverse(), 0x343b34),
    ...front.map((p, i) => {
      const next = (i + 1) % front.length;
      return surface([p, back[i], back[next], front[next]], 0x343b34);
    }),
  ];
}
