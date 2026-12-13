import type { Graphics } from '../rendering/scene';
import type { CcBogieMotion } from '../rendering/cc-drawing';
import { point, transform } from '../rendering/modular/assembly';
import { ccDimensions } from '../rendering/cc-spec';

import type { CcVariant } from '../rendering/cc-spec';
const previous = new WeakMap<Graphics, string>();
export function paintCcTrack(
  g: Graphics,
  angle: number,
  m: CcBogieMotion,
  side = false,
  bogie = false,
  variant: CcVariant = 'cc',
) {
  const key = [angle, m.front, m.rear, side, bogie, variant].join(':');
  if (previous.get(g) === key) return;
  previous.set(g, key);
  g.clear();
  const half = bogie ? 2.5 : ccDimensions(variant).length / 2 + 1;
  if (side) {
    g.moveTo(-half, 0)
      .lineTo(half, 0)
      .stroke({ color: 0x596153, width: 0.045 });
    return;
  }
  const sample = (x: number, y: number) =>
    trackPoint(x, y, angle, m, bogie, ccDimensions(variant).pivot);
  paintRails(g, half, sample);
}
function path(x: number, m: CcBogieMotion, bogie: boolean, a: number) {
  if (bogie) return { y: x * Math.tan(m.front), slope: Math.tan(m.front) };
  const L = 2 * a,
    left = Math.tan(m.rear),
    right = Math.tan(m.front);
  if (x < -a) return { y: (x + a) * left, slope: left };
  if (x > a) return { y: (x - a) * right, slope: right };
  const t = (x + a) / L;
  return {
    y: L * ((t * t * t - 2 * t * t + t) * left + (t * t * t - t * t) * right),
    slope: (3 * t * t - 4 * t + 1) * left + (3 * t * t - 2 * t) * right,
  };
}
function trackPoint(
  x: number,
  offset: number,
  angle: number,
  m: CcBogieMotion,
  bogie: boolean,
  pivot: number,
) {
  const p = path(x, m, bogie, pivot),
    yaw = Math.atan(p.slope);
  return transform(
    point(x - Math.sin(yaw) * offset, p.y + Math.cos(yaw) * offset),
    point(),
    angle,
  );
}

function paintRails(
  g: Graphics,
  half: number,
  sample: (x: number, y: number) => { x: number; y: number },
) {
  for (let x = -half + 0.2; x <= half - 0.2; x += 0.65) {
    const a = sample(x, -1.15),
      b = sample(x, 1.15);
    g.moveTo(a.x, a.y)
      .lineTo(b.x, b.y)
      .stroke({ color: 0x918871, width: 0.16 });
  }
  for (const offset of [-0.7175, 0.7175]) {
    const p = Array.from({ length: 81 }, (_, i) =>
      sample(-half + (i * half) / 40, offset),
    );
    g.poly(
      p.flatMap((v) => [v.x, v.y]),
      false,
    ).stroke({ color: 0x596153, width: 0.065 });
  }
}
