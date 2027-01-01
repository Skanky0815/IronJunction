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
  width = 0.59,
) {
  const y = s * 1.35;
  const at = (u: number, z: number) =>
    front
      ? point(-0.32, s * (0.976 + u), z)
      : point(x + (u * width) / 0.59, y, short ? cabWindowZ(z) : z);
  return windowShapes(at, front, glazed, front ? s < 0 : s > 0);
}
export function sideCabWindow(
  x: number,
  s: number,
  glazed: boolean,
  width: number,
  height: number,
) {
  return windowShapes(
    (u, z) =>
      point(
        x + (u * width) / 0.59,
        s * 1.35,
        2.85 + ((z - 2.85) * height) / 0.806,
      ),
    false,
    glazed,
    s > 0,
  );
}
export function ovalFrontWindow(s: number, inner: number, outer: number) {
  const centre = (inner + outer) / 2;
  const scale = (outer - inner) / 0.564;
  return windowShapes(
    (u, z) => point(-0.32, s * (centre + u * scale), z),
    true,
    true,
    s < 0,
  );
}
function windowShapes(
  at: (u: number, z: number) => ReturnType<typeof point>,
  front: boolean,
  glazed: boolean,
  flip: boolean,
) {
  const ring = windowRing(at, front),
    pane = ring.slice(0, -1);
  const triangles = (i: number, p: ReturnType<typeof point>) =>
    surface(flip ? [corner(i), ring[i], p] : [corner(i), p, ring[i]], c.green);
  if (flip) pane.reverse();
  const corner = (i: number) =>
    at(
      (i < 6 || i >= 18 ? 1 : -1) * (front ? 0.282 : 0.295),
      2.85 + (i < 12 ? 0.403 : -0.403),
    );
  return [
    ...(glazed ? [{ ...surface(pane, glass.color), alpha: glass.alpha }] : []),
    ...ring
      .slice(1)
      .flatMap((p, i) => [
        tube(ring[i], p, 0.018, c.greenLight),
        ...(!front && i % 6 === 5 ? [] : [triangles(i, p)]),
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
