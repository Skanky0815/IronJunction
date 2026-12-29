import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import type { Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';
const { black, green } = b;
type Plane = (u: number, v: number, d: number) => Vec3;
function band(inner: Vec3[], outer: Vec3[], color: number) {
  return inner.map((a, i) => {
    const j = (i + 1) % inner.length;
    return surface(
      [a, outer[i], outer[j], inner[j]],
      color,
      color === b.wood ? 'cabWood' : 'locomotivePaint',
    );
  });
}
type WindowSpec = {
  width: number;
  height: number;
  wallWidth: number;
  wallHeight: number;
  shape: 'oval' | 'rounded' | 'round';
};
export function windowReveal(
  at: Plane,
  { width: w, height: h, wallWidth, wallHeight, shape }: WindowSpec,
) {
  const front = shape === 'oval',
    power = shape === 'round' ? 1 : front ? 0.93 : 0.36;
  const n = front ? 20 : shape === 'round' ? 24 : 16;
  const ring = (w: number, h: number, d: number, square = false) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * (i + (front ? 0.5 : 0))) / n;
      const u = Math.cos(a),
        v = Math.sin(a),
        m = Math.max(Math.abs(u), Math.abs(v));
      const curve = (x: number) =>
        square ? x / m : Math.sign(x) * Math.abs(x) ** power;
      return at(w * curve(u), h * curve(v), d);
    });
  const glass = ring(w, h, -0.025),
    rim = ring(w + 0.019, h + 0.019, 0.043);
  const edge = ring(w + 0.051, h + 0.051, 0.023);
  const wall = ring(wallWidth, wallHeight, 0, true);
  return [
    { ...surface(glass, b.glass, 'windowGlass'), alpha: 0.48 },
    ...band(glass, rim, black),
    ...band(rim, edge, b.wood),
    ...band(edge, wall, green),
  ];
}
