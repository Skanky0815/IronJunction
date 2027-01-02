import type { Talbot } from '../shared/el-talbot';
import { type Part, point as p } from './modular/assembly';
import { part, ends } from './ot-body';
import { rectangularHeap, rockOf } from './bulk-surface';
import { box, tube, surface } from './platform-primitives';
import { iron, edge } from './el-talbot-omt';

export function talbotLoad(t: Talbot, fill: number) {
  if (!fill) return [];
  const short = t.key === 'el425',
    center = short ? -0.39 : 0;
  const rise = Math.min(1, fill * 1.65);
  const width = short ? 0.78 + 0.52 * rise : 0.59 + 0.7 * rise;
  const length = short ? 3.88 : 4.04 + 0.36 * rise;
  const z = (short ? 2.36 : 1.28) + fill * (short ? 1.06 : 1.51);
  return [
    part(
      'ore',
      rectangularHeap(
        rockOf('ore'),
        length * 2,
        width * 2,
        (u, v) => {
          const a = 2 * u - 1,
            b = 2 * v - 1;
          return p(
            center + a * length,
            b * width,
            z + 0.28 * fill * (1 - b * b) * (1 - a * a),
          );
        },
        z - 0.02,
        fill,
      ),
    ),
  ];
}

export function talbotGates(t: Talbot, open: number) {
  const short = t.key === 'el425',
    y = short ? 0.74 : 1.28,
    h = short ? 1.27 : 0.56;
  return ends.map((s) => {
    const origin = p(0, s * y, short ? 2.32 : 1.44);
    const angle = s * open * 1.1;
    return part(
      'lid:' + s + ':0',
      t.bays.flatMap((x) => gate(t, x, s, h, angle)),
      origin,
    );
  });
}
function gate(
  t: Talbot,
  x: number,
  s: number,
  h: number,
  angle: number,
): Part['shapes'] {
  const short = t.key === 'el425';
  const w = short && x > 3 ? 0.94 : short && x < -3 ? 1.12 : t.pitch;
  if (angle) {
    const u = Math.sin(angle) * h,
      v = -Math.cos(angle) * h;
    return [
      tube(p(x - w / 2, u, v), p(x + w / 2, u, v), 0.025, edge),
      surface(
        [p(x - w / 2), p(x + w / 2), p(x + w / 2, u, v), p(x - w / 2, u, v)],
        iron,
        'coachPaint',
      ),
    ];
  }
  return closedGate(x, w, h, s, short);
}
function closedGate(
  x: number,
  w: number,
  h: number,
  s: number,
  short: boolean,
) {
  const y = s * 0.05;
  return [
    box(
      x - w / 2 + 0.02,
      -0.04,
      -h,
      w - 0.04,
      0.08,
      h,
      short ? 0x32383b : iron,
      'coachPaint',
    ),
    ...ends.map((e) =>
      tube(p(x, y, -0.03), p(x + e * w * 0.45, y, 0.03 - h), 0.03, edge),
    ),
    tube(p(x, s * 0.08, 0.05), p(x, s * 0.08, -h * 0.64), 0.026, 0x827974),
  ];
}
