import { Graphics } from '../rendering/scene';
import { point, transform } from '../rendering/modular/assembly';
import { HRMZ } from '../rendering/hrmz-spec';
const tracks = new WeakMap<Graphics, string>();
export function hrmzPairTrack(angle: number, curved: boolean) {
  const g = new Graphics();
  updateHrmzPairTrack(g, angle, curved ? Math.PI / 12 : 0);
  return g;
}
export function updateHrmzPairTrack(g: Graphics, angle: number, bend: number) {
  const key = `${angle}/${bend}`;
  if (tracks.get(g) === key) return;
  tracks.set(g, key);
  g.clear();
  const radius =
    Math.abs(bend) < 1e-6
      ? Infinity
      : (HRMZ.length * Math.cos(bend)) / (2 * Math.sin(bend));
  for (let x = -10; x <= 10; x += 0.65) {
    const a = railPoint(x, -1.15, radius, bend, angle),
      b = railPoint(x, 1.15, radius, bend, angle);
    g.moveTo(a.x, a.y)
      .lineTo(b.x, b.y)
      .stroke({ color: 0x918871, width: 0.16 });
  }
  for (const side of [-0.7175, 0.7175]) {
    for (let i = 0; i <= 64; i++) {
      const p = railPoint(-10.5 + (i * 21) / 64, side, radius, bend, angle);
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.stroke({ color: 0x596153, width: 0.065 });
  }
}
function railPoint(
  x: number,
  side: number,
  r: number,
  bend: number,
  angle: number,
) {
  if (!Number.isFinite(r)) return transform(point(x, side), point(), angle);
  const root = Math.sqrt(r * r - x * x),
    yaw = Math.atan2(x, root);
  return transform(
    point(
      x - Math.sin(yaw) * side,
      r * Math.cos(bend) - root + Math.cos(yaw) * side,
    ),
    point(),
    angle,
  );
}
