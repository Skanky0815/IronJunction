import { point } from './modular/assembly';
import type { Vec3, MaterialKind } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { PWPOST } from './pwpost-spec';
import { glazed } from './wagon-glass';
export function postWindow(
  x: number,
  side: number,
  width: number,
  bottom: number,
  height: number,
  bars = false,
) {
  const y = side * 1.465;
  const outline = roundedTop(x, bottom, width, height);
  return [
    glazed(
      postSideSurface(
        outline.map(([a, z]) => point(a, y, z)),
        side,
        0x829490,
      ),
    ),
    ...outline.map(([a, z], i) => {
      const next = outline[(i + 1) % outline.length];
      return tube(
        point(a, y + side * 0.012, z),
        point(next[0], y + side * 0.012, next[1]),
        0.021,
        PWPOST.brass,
      );
    }),
    ...(bars ? windowBars(x, y + side * 0.025, width, bottom, height) : []),
  ];
}
function roundedTop(x: number, z: number, width: number, height: number) {
  const r = Math.min(0.13, width / 4),
    top = z + height;
  return [
    [x, z],
    [x + width, z],
    [x + width, top - r],
    [x + width - r * 0.3, top - r * 0.3],
    [x + width - r, top],
    [x + r, top],
    [x + r * 0.3, top - r * 0.3],
    [x, top - r],
  ];
}
function windowBars(
  x: number,
  y: number,
  width: number,
  z: number,
  height: number,
) {
  const left = x + 0.035,
    right = x + width - 0.035;
  return Array.from({ length: 7 }, (_, i) => {
    const center = z + 0.08 + (i * (height - 0.23)) / 6;
    return postSideSurface(
      [
        point(left, y, center - 0.012),
        point(right, y, center - 0.012),
        point(right, y, center + 0.012),
        point(left, y, center + 0.012),
      ],
      Math.sign(y),
      0x9ca799,
    );
  });
}
export function postWindowWall(
  start: number,
  end: number,
  side: number,
  windowX: number,
  width: number,
  bars: boolean,
) {
  const y = side * 1.4 - 0.045,
    z = 2.12,
    top = 3.14;
  return [
    wallStrip(start, y, 1.3, end - start, z - 1.3),
    wallStrip(start, y, top, end - start, 3.35 - top),
    wallStrip(start, y, z, windowX - start, top - z),
    wallStrip(windowX + width, y, z, end - windowX - width, top - z),
    ...postWindow(windowX, side, width, z, top - z, bars),
    ...windowCorners(windowX, side, width, z, top - z),
  ];
}
function wallStrip(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
) {
  return box(x, y, z, width, 0.09, height, PWPOST.paint, 'coachPaint');
}

function windowCorners(
  x: number,
  side: number,
  width: number,
  z: number,
  height: number,
) {
  const r = Math.min(0.13, width / 4),
    y = side * 1.45;
  return [0, 1].map((s) => {
    const a = x + s * width,
      inward = s ? -1 : 1;
    return postSideSurface(
      [
        point(a, y, z + height),
        point(a + inward * r, y, z + height),
        point(a, y, z + height - r),
      ],
      side,
      PWPOST.paint,
      'coachPaint',
    );
  });
}

export function postSideSurface(
  points: Vec3[],
  side: number,
  color: number,
  material?: MaterialKind,
) {
  const area = points.reduce((sum, p, i) => {
    const next = points[(i + 1) % points.length];
    return sum + p.x * next.z - next.x * p.z;
  }, 0);
  const ordered = area * side > 0 ? points.toReversed() : points;
  const index = ordered.findIndex((a, i) => {
    const b = ordered[(i + 1) % ordered.length],
      c = ordered[(i + 2) % ordered.length];
    return (
      ((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)) * side < -1e-10
    );
  });
  const rotated = [...ordered.slice(index), ...ordered.slice(0, index)];
  return surface(rotated, color, material);
}
