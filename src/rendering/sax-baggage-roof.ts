import { saxBaggage as g } from '../shared/sax-baggage';
import { PW4 as P, pw4Part } from './pw4-spec';
import { point as p, type Vec3 } from './modular/assembly';
import { glazed } from './wagon-glass';
import { surface, tube } from './platform-primitives';
const edge = 0x393834,
  felt = 0xd7c8a9;
export function saxHalf(x: number) {
  const t = Math.max(
    0,
    Math.min(1, (Math.abs(x) - g.taper) / (P.taperEnd - g.taper)),
  );
  return g.half + (P.endHalfWidth + 0.045 - g.half) * t;
}
function arch(x: number) {
  const half = saxHalf(x) + 0.086;
  return Array.from({ length: 21 }, (_, i) => {
    const t = (i - 10) / 10;
    return p(x, half * t, P.eaves + (3.81 - P.eaves) * (1 - t * t));
  });
}
function sheet(l: Vec3[], r: Vec3[]) {
  return [
    ...l.slice(1).map((q, i) => {
      const points = [l[i], r[i], r[i + 1], q];
      return surface(
        l[i].x < r[i].x ? points : points.reverse(),
        felt,
        'coachRoof',
      );
    }),
    ...[0, 20].map((i) => tube(l[i], r[i], 0.022, edge)),
  ];
}
function rim(e: number, raised: boolean, center: number) {
  return arch(center + e * 1.375).map(({ x, z }, i) => {
    const t = Math.abs(i - 10) / 10;
    const setback = 0.465 * (1 - Math.sqrt(1 - t ** 6));
    const u = x - e * setback;
    return p(
      u,
      ((i - 10) / 10) * (saxHalf(u) + 0.086),
      z + (raised ? 0.34 * (1 - t * t) : 0),
    );
  });
}
function lookout(e: number, brown: number, center: number) {
  const top = rim(e, true, center),
    base = rim(e, false, center);
  return top.slice(1).flatMap((q, i) => {
    const a = base[i],
      b = base[i + 1];
    const panel = (points: Vec3[], color = brown) =>
      surface(e > 0 ? points : points.reverse(), color);
    const cap = tube(top[i], q, 0.021, 0xe6d6b3);
    if (i === 0) return [cap, panel([a, b, q])];
    if (i === 19) return [cap, panel([a, b, top[i]])];
    if (i < 3 || i >= 17) return [cap, panel([a, b, q, top[i]])];
    const offset = (v: Vec3, h: number) => p(v.x, v.y, v.z + h);
    const l = offset(a, 0.045),
      r = offset(b, 0.045),
      u = offset(top[i], -0.045),
      v = offset(q, -0.045);
    return [
      cap,
      panel([a, b, r, l]),
      panel([u, v, q, top[i]]),
      glazed(panel([l, r, v, u], 0x819899)),
      ...([3, 8, 12, 17].includes(i) ? [tube(a, top[i], 0.029, brown)] : []),
    ];
  });
}
function halfRoof(e: number, brown: number, center: number) {
  const rows = [
    rim(e, false, center),
    ...[-8.69, -P.taperEnd, -g.taper, g.taper, P.taperEnd, 8.69]
      .filter((x) => e * (x - center) > 1.375)
      .sort((a, b) => e * (a - b))
      .map(arch),
  ];
  return [
    ...rows.slice(1).map((row, i) => sheet(rows[i], row)),
    [
      surface(
        e > 0 ? arch(P.end).reverse() : arch(-P.end),
        brown,
        'coachPaint',
      ),
    ],
    lookout(e, brown, center),
  ].flat();
}
function vents(center: number) {
  return (
    center ? [-7.2, -3.5, 0, 3.5, 8.14] : [-8.14, -4.23, -1.65, 0, 4.23, 8.14]
  ).flatMap((x) => {
    const z = Math.abs(x - center) < 1 ? 4.15 : 3.81;
    return [
      tube(p(x, 0, z - 0.025), p(x, 0, z + 0.13), 0.06, edge),
      tube(p(x, 0, z + 0.085), p(x, 0, z + 0.154), 0.092, edge),
    ];
  });
}
export function saxBaggageRoof(brown: number, center: number) {
  return [
    pw4Part(
      'roof',
      [-1, 1].flatMap((e) => halfRoof(e, brown, center)),
    ),
    pw4Part('lookout-roof', raisedRoof(center)),
    pw4Part('vents', vents(center)),
  ];
}

function raisedRoof(center: number) {
  const rows = [
    rim(-1, true, center),
    ...[-P.taperEnd, -g.taper]
      .filter((x) => Math.abs(x - center) < 0.91)
      .map((x) =>
        arch(x).map(({ y, z }, i) =>
          p(x, y, z + 0.34 * (1 - ((i - 10) / 10) ** 2)),
        ),
      ),
    rim(1, true, center),
  ];
  return rows.slice(1).flatMap((row, i) => sheet(rows[i], row));
}
