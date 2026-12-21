import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { paint, part, sides, black } from './ptl-gear';
const green = paint.body;
function frontWindow(y: number, w: number, base: number, top: number) {
  const at = (d: number, z: number) => p(1.02, y + d, z);
  const arch = Array.from({ length: 7 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return at(w * Math.cos(a), top + 0.085 * Math.sin(a));
  });
  const rim = [at(-w, base), at(w, base), ...arch];
  const cap = (u: number) => p(1.02, u, 3.33);
  return [
    box(0.94, y - w, 2.35, 0.08, w * 2, base - 2.35, green),
    ...arch
      .slice(1)
      .map((v, i) => surface([v, arch[i], cap(arch[i].y), cap(v.y)], green)),
    { ...surface(rim, colors.glass), alpha: 0.135 },
    ...rim.map((v, i) => tube(v, rim[(i + 1) % rim.length], 0.018, black)),
  ];
}
export function frontWall() {
  return part('end:1', [
    box(0.94, -1.23, 1.26, 0.08, 2.46, 1.09, green),
    box(0.94, -0.14, 2.35, 0.08, 0.28, 0.98, green),
    ...sides.flatMap((k) => [
      box(0.94, k * 0.7 - 0.08, 2.35, 0.08, 0.16, 0.98, green),
      box(0.94, k * 1.185 - 0.045, 2.35, 0.08, 0.09, 0.98, green),
      ...frontWindow(k * 0.38, 0.24, 2.64, 3.23),
      ...frontWindow(k * 0.96, 0.18, 2.42, 3.09),
    ]),
  ]);
}
