import { CAB_INSIDE, paintedInside } from './cab-interior';
import { point as p } from './modular/assembly';
import { surface, box, tube } from './platform-primitives';
import { olive, sides, part, boilerAxis as sill } from './vic-gear';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { ovalSunshade, SUNSHADE_REACH } from './cab-sunshade';

function arch(left: number, right: number, top: number, r: number) {
  const corner = (x: number, start: number) =>
    Array.from({ length: 5 }, (_, i) => {
      const a = start - (i * Math.PI) / 8;
      return [x + r * Math.cos(a), top - r + r * Math.sin(a)];
    });
  return [
    [left, sill],
    ...corner(left + r, Math.PI),
    ...corner(right - r, Math.PI / 2),
    [right, sill],
  ];
}
function sideOpening(
  s: number,
  left: number,
  right: number,
  top: number,
  r: number,
  partial = false,
) {
  const path = arch(left, right, top, r);
  const pane = partial
    ? [...path.slice(0, 6), [-4.08, top], [-4.08, sill]]
    : path;
  return [
    ...sideFrame(path, s, top),
    {
      ...surface(
        pane.map(([x, z]) => p(x, 1.44 * s, z)),
        0x78918f,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}
function sideFrame(path: number[][], s: number, top: number) {
  const at = ([x, z]: number[], d: number) => p(x, d * s, z);
  return path.slice(1).flatMap((b, i) => {
    const a = path[i];
    return [
      surface([at(a, 1.4), at(b, 1.4), at(b, 1.48), at(a, 1.48)], olive),
      ...(a[0] === b[0] || a[1] === b[1]
        ? []
        : [1.4, 1.48].map((d) =>
            surface(
              [
                at(a, d),
                at(b, d),
                ...[b, a]
                  .filter((q) => q[1] < top)
                  .map((q) => p(q[0], s * d, top)),
              ],
              d === 1.4 ? CAB_INSIDE : olive,
            ),
          )),
    ];
  });
}
export function sideWindows(s: number) {
  const y = 1.44 * s;
  return [
    box(-5.04, y - 0.04, sill, 0.54, 0.08, 3.78 - sill, olive),
    box(-4.5, y - 0.04, 3.66, 2.35, 0.08, 0.12, olive),
    box(-2.93, y - 0.04, sill, 0.16, 0.08, 0.81, olive),
    box(-2.77, y - 0.04, 3.55, 0.43, 0.08, 0.11, olive),
    box(-2.34, y - 0.04, sill, 0.19, 0.08, 0.81, olive),
    ...sideOpening(s, -4.5, -2.93, 3.66, 0.18, true),
    ...sideOpening(s, -2.77, -2.34, 3.55, 0.105),
    tube(p(-4.08, y, sill), p(-4.08, y, 3.66), 0.016, olive),
    tube(p(-4.5, y, 3.12), p(-4.08, y, 3.12), 0.012, olive),
    box(-2.95, y - 0.063, sill - 0.01, 0.63, 0.126, 0.05, olive),
  ];
}
function visor(x: number, y: number, end: number) {
  const reach = (end * 0.175) / (0.035 + SUNSHADE_REACH);
  const move = (v: ReturnType<typeof p>) => p(x + (v.x - x) * reach, v.y, v.z);
  return ovalSunshade(x, y, 3.33, olive, [0.224, 0.348]).map((q) => {
    if (q.kind === 'surface') return { ...q, points: q.points.map(move) };
    if (q.kind === 'tube') return { ...q, from: move(q.from), to: move(q.to) };
    return q;
  });
}
function endWindow(x: number, y: number, end: number) {
  const angles = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);
  const at = (a: number, d: number, outer = false) => {
    const u = Math.cos(a),
      v = Math.sin(a);
    const k = outer ? 1 / Math.max(Math.abs(u), Math.abs(v)) : 1;
    return p(
      x + d * end,
      y + u * k * (outer ? 0.29 : 0.2),
      3.33 + v * k * (outer ? 0.42 : 0.32),
    );
  };
  return [
    ...ovalFrame(angles, at),
    {
      ...surface(
        angles.map((a) => at(a, 0)),
        0x78918f,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
    ...visor(x + end * 0.045, y, end),
  ];
}
export function cabEnd(x: number) {
  const end = x < -4 ? -1 : 1;
  const bottom = end > 0 ? 1.73 : 1.47;
  return part(
    'cab-wall:' + x,
    paintedInside(
      [
        box(x, -1.47, bottom, 0.09, 2.94, 2.91 - bottom, olive),
        box(x, -0.8, 2.91, 0.09, 1.6, 0.84, olive),
        ...sides.flatMap((s) => [
          box(x, s * 1.425 - 0.045, 2.91, 0.09, 0.09, 0.84, olive),
          ...endWindow(x + 0.045, s * 1.09, end),
        ]),
      ],
      end > 0 ? 'xMin' : 'xMax',
    ),
  );
}

function ovalFrame(
  angles: number[],
  at: (a: number, d: number, outer?: boolean) => ReturnType<typeof p>,
) {
  return angles.flatMap((a, i) => {
    const b = angles[(i + 1) % angles.length];
    return [
      ...[-0.045, 0.045].map((d) =>
        surface(
          [at(a, d, true), at(b, d, true), at(b, d), at(a, d)],
          d < 0 ? CAB_INSIDE : olive,
        ),
      ),
      surface(
        [at(a, -0.045), at(b, -0.045), at(b, 0.045), at(a, 0.045)],
        olive,
      ),
    ];
  });
}
