import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import {
  EXPRESS as E,
  expressColor,
  expressSmallWindows,
  expressWindows,
  type ExpressVariant,
} from './express-coach-spec';

function roundedFrame(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  inset: number,
) {
  const r = h > 0.8 ? 0.105 - (1.028 - h) / 2 : 0.073 - (0.62 - h) / 2;
  return [
    [-1, -1, 2],
    [1, -1, 3],
    [1, 1, 0],
    [-1, 1, 1],
  ].flatMap(([dx, dz, q]) =>
    Array.from({ length: 4 }, (_, i) => {
      const a = ((q + i / 3) * Math.PI) / 2;
      return point(
        x + dx * (w / 2 - r) + (r - inset) * Math.cos(a),
        y,
        z + dz * (h / 2 - r) + (r - inset) * Math.sin(a),
      );
    }),
  );
}
function border(
  y: number,
  x: number,
  z: number,
  w: number,
  h: number,
  stroke: number,
  color: number,
) {
  const corners = (inset: number) => roundedFrame(x, y, z, w, h, inset);
  const outer = corners(0),
    inner = corners(stroke);
  if (h > 0.8 && Math.abs(y) > 1.4) return arch(outer, inner, color);
  return outer.map((p, i) => {
    const next = (i + 1) % outer.length;
    const face = [p, outer[next], inner[next], inner[i]];
    return surface(y > 0 ? face.reverse() : face, color);
  });
}
function arch(
  outer: ReturnType<typeof point>[],
  inner: typeof outer,
  color: number,
) {
  const open = (path: typeof outer) => [
    { ...path[7], z: 2.136 },
    ...path.slice(8),
    { ...path[0], z: 2.136 },
  ];
  const a = open(outer),
    b = open(inner);
  return a.slice(1).map((v, i) => {
    const face = [a[i], v, b[i + 1], b[i]];
    return surface(v.y > 0 ? face.reverse() : face, color);
  });
}
function sill(variant: ExpressVariant, y: number, a: number, b: number) {
  const green = expressColor(variant, (a + b) / 2) === E.green;
  return [
    [0, 0.012, green ? 0xe6ca75 : 0xcb984c],
    [0.022, 0.008, green ? 0xab822c : 0x912f23],
  ].map(([d, w, color]) => {
    const z = 2.136 + d,
      l = a - d,
      r = b + d;
    const f = [
      point(l, y, z),
      point(r, y, z),
      point(r, y, z + w),
      point(l, y, z + w),
    ];
    return surface(y > 0 ? f.reverse() : f, color);
  });
}
function lining(
  variant: ExpressVariant,
  y: number,
  x: number,
  w: number,
  window: boolean,
) {
  const green = expressColor(variant, x) === E.green;
  const z = window ? 2.65 : 1.735,
    h = window ? 1.028 : 0.62;
  const inset = window ? 0.022 : 0.033;
  const stroke = window ? 0.012 : 0.018;
  return [
    ...border(y, x, z, w, h, stroke, green ? 0xe6ca75 : 0xcb984c),
    ...border(
      y,
      x,
      z,
      w - inset * 2,
      h - inset * 2,
      0.008,
      green ? 0xab822c : 0x912f23,
    ),
  ];
}
export function prussianLining(
  variant: ExpressVariant,
  side: number,
  divisions: number[],
) {
  if (variant === 'b4u') return [];
  const cuts = [-E.doorBayStart, ...divisions, E.doorBayStart];
  return [
    ...cuts
      .slice(1)
      .flatMap((b, i) =>
        lining(
          variant,
          side * 1.508,
          (cuts[i] + b) / 2,
          b - cuts[i] - 0.095,
          false,
        ),
      ),
    ...windowLining(variant, side),
  ];
}
function windowLining(variant: ExpressVariant, side: number) {
  const windows = [
    ...expressWindows(variant),
    ...expressSmallWindows(variant),
  ].sort((a, b) => a.x - b.x);
  return [
    ...windows
      .slice(1)
      .flatMap(({ x, width }, i) =>
        sill(
          variant,
          side * 1.561,
          windows[i].x + windows[i].width / 2 + 0.041,
          x - width / 2 - 0.041,
        ),
      ),
    ...windows.flatMap(({ x, width }) =>
      lining(variant, side * 1.561, x, width + 0.082, true),
    ),
  ];
}
export function prussianDoorLining(
  variant: ExpressVariant,
  x: number,
  side: number,
) {
  return [
    ...lining(variant, side * (E.entranceHalfWidth + 0.07), x, 0.59, false),
    ...lining(variant, side * (E.entranceHalfWidth + 0.111), x, 0.492, true),
  ];
}
