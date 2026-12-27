import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { G3 as c } from './g3-spec';
export const cabWindowZ = (z: number) => 2.447 + (z - 2.447) * 0.8;
const glass = { color: c.glass, alpha: CAB_GLASS_ALPHA };
export function cabWindow(
  x: number,
  s: number,
  front: boolean,
  glazed: boolean,
  short = false,
) {
  const y = s * 1.35;
  const at = (u: number, z: number) =>
    front
      ? point(-0.32, s * (0.976 + u), z)
      : point(x + u, y, short ? cabWindowZ(z) : z);
  return windowShapes(at, front, glazed);
}
function windowShapes(
  at: (u: number, z: number) => ReturnType<typeof point>,
  front: boolean,
  glazed: boolean,
) {
  const ring = windowRing(at, front);
  const corner = (i: number) =>
    at(
      (i < 6 || i >= 18 ? 1 : -1) * (front ? 0.282 : 0.295),
      2.85 + (i < 12 ? 0.403 : -0.403),
    );
  return [
    ...(glazed
      ? [{ ...surface(ring.slice(0, -1), glass.color), alpha: glass.alpha }]
      : []),
    ...ring
      .slice(1)
      .flatMap((p, i) => [
        tube(ring[i], p, 0.018, c.greenLight),
        ...(!front && i % 6 === 5
          ? []
          : [surface([corner(i), ring[i], p], c.green)]),
      ]),
  ];
}
function windowRing(
  at: (u: number, z: number) => ReturnType<typeof point>,
  front: boolean,
) {
  const circle = Array.from({ length: 25 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return at(0.282 * Math.cos(a), 2.85 + 0.403 * Math.sin(a));
  });
  const ring = front
    ? circle
    : Array.from({ length: 24 }, (_, i) => {
        const a = (Math.floor(i / 6) * Math.PI) / 2 + ((i % 6) * Math.PI) / 10;
        return at(
          (i < 6 || i >= 18 ? 0.18 : -0.18) + 0.115 * Math.cos(a),
          2.85 + (i < 12 ? 0.288 : -0.288) + 0.115 * Math.sin(a),
        );
      });
  if (!front) ring.push(ring[0]);
  return ring;
}
