import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import { point as p, type Vec3 } from './modular/assembly';
import { surface, tube } from './platform-primitives';

type Corner = [number, number];

function inset(
  [x, z]: Corner,
  [u, v]: Corner,
  [w, h]: Corner,
  y: number,
  gap: number,
) {
  const dx = Math.sign(x - u),
    dz = Math.sign(z - v),
    ex = Math.sign(w - x),
    ez = Math.sign(h - z);
  const a = x - gap * (dz + ez),
    b = z + gap * (dx + ex);
  const bevel = dx * ez - dz * ex > 0 ? 0.045 : 0.032;
  return {
    outer: p(x, y, z),
    start: p(a - bevel * dx, y, b - bevel * dz),
    end: p(a + bevel * ex, y, b + bevel * ez),
  };
}
export function lining(y: number, outline: Corner[], gap = 0.06) {
  const corners = outline.map((q, i) =>
    inset(q, outline.at(i - 1)!, outline[(i + 1) % outline.length], y, gap),
  );
  const band = (points: Vec3[]) =>
    surface(y > 0 ? points.reverse() : points, c.black);
  return corners.flatMap(({ outer, start, end }, i) => {
    const next = corners[(i + 1) % corners.length];
    return [
      band([outer, next.outer, next.start, end]),
      band([outer, end, start]),
      tube(start, end, 0.009, c.lining),
      tube(end, next.start, 0.009, c.lining),
    ];
  });
}
export function framePanel(
  y: number,
  left: number,
  right: number,
  bottom: number,
  top: number,
  gap = 0.06,
) {
  return lining(
    y,
    [
      [left, bottom],
      [right, bottom],
      [right, top],
      [left, top],
    ],
    gap,
  );
}
export function tankLining(s: number) {
  return lining(s * 1.329, [
    [-2.65, 1.27],
    [-1.53, 1.27],
    [-1.53, 1.67],
    [1.42, 1.67],
    [1.42, 2.32],
    [-2.65, 2.32],
  ]);
}
