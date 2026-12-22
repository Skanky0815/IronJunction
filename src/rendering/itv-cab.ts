import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { piece, sides } from './itv-gear';
import { LOCO_PAINT } from './loco-paint';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

const { black, green } = LOCO_PAINT;
const paint = 'locomotivePaint';
const at = (x: number, i: number) => p(x, i * 0.287, 4.014 - 0.007 * i * i);
export function roof() {
  return piece('roof', [
    ...Array.from({ length: 10 }, (_, i) => i - 5).flatMap((i) => [
      surface(
        [at(-4.095, i), at(-1.805, i), at(-1.805, i + 1), at(-4.095, i + 1)],
        black,
        'pw3Roof',
      ),
      ...[-4.095, -1.805].map((x) =>
        tube(at(x, i), at(x, i + 1), 0.033, black),
      ),
    ]),
    ...sides.map((s) =>
      tube(at(-4.095, 5 * s), at(-1.805, 5 * s), 0.033, black),
    ),
    box(-3.16, -0.4, 3.997, 0.63, 0.8, 0.106, 0x5a5449),
    box(-3.21, -0.45, 4.097, 0.73, 0.9, 0.049, black),
  ]);
}
function gable(x: number, end: number) {
  const top = (i: number) => {
    const q = at(x, i);
    return p(
      x,
      Math.max(-1.399, Math.min(1.399, q.y)),
      q.z + (Math.abs(i) === 5 ? 0.009 : 0),
    );
  };
  return Array.from({ length: 10 }, (_, i) => {
    const a = top(i - 5),
      b = top(i - 4);
    const panel = [p(x, a.y, 3.68), p(x, b.y, 3.68), b, a];
    return surface(end > 0 ? panel : panel.reverse(), green, paint);
  });
}
type WindowPoint = (u: number, z: number, depth: number) => Vec3;
const lip = (a: Vec3, b: Vec3, c: Vec3, d: Vec3) =>
  surface([a, b, c, d], black, 'cabMetal');
function arch(point: WindowPoint, half: number, r: number, depth: number) {
  const inner = half - r;
  const corner = (s: number, i: number, d: number) => {
    const t = (i * Math.PI) / 8;
    return point(s * (inner + r * Math.sin(t)), r * (Math.cos(t) - 1), d);
  };
  return [
    lip(
      point(-inner, 0, 0),
      point(inner, 0, 0),
      point(inner, -0.014, depth),
      point(-inner, -0.014, depth),
    ),
    ...sides.flatMap((s) =>
      Array.from({ length: 4 }, (_, i) => {
        const a = corner(s, i, 0),
          b = corner(s, i + 1, 0);
        const edge = (j: number) => {
          const q = corner(s, j, depth * (1 - 0.18 * j));
          return { ...q, z: q.z - 0.014 };
        };
        return [
          surface([point(s * half, 0, 0), a, b], green, paint),
          lip(a, b, edge(i + 1), edge(i)),
        ];
      }).flat(),
    ),
  ];
}
export function sideArch(s: number, rear: number, front: number) {
  const center = (rear + front) / 2;
  return arch(
    (u, z, d) => p(center + u, s * (1.407 + d), 3.66 + z),
    (front - rear) / 2,
    0.095,
    0.058,
  );
}
function endWindow(x: number, end: number, s: number) {
  const y = s * 0.875;
  return [
    box(x, s * 1.245 - 0.076, 2.87, 0.088, 0.152, 0.825, green, paint),
    {
      ...box(x + 0.032, y - 0.295, 2.87, 0.024, 0.59, 0.81, 0x829c9e),
      alpha: CAB_GLASS_ALPHA,
    },
    ...arch(
      (u, z, d) => p(x + 0.044 + end * (0.046 + d), y + u, 3.68 + z),
      0.295,
      0.155,
      0.125,
    ),
  ];
}
export function cabEnds() {
  return sides.flatMap((end) => {
    const x = end > 0 ? -1.94 : -4.04;
    return [
      box(x, -1.325, 1.78, 0.088, 2.65, 1.09, green, paint),
      box(x, -0.58, 2.87, 0.088, 1.16, 0.81, green, paint),
      ...gable(x + (end > 0 ? 0.088 : 0), end),
      ...sides.flatMap((s) => endWindow(x, end, s)),
    ];
  });
}
