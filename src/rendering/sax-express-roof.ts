import { sax09 as g } from '../shared/sax-express';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { EXPRESS as E } from './express-coach-spec';
import { coachLayoutX } from './express-coach-layout';
import { expressRoofHalf, expressEave } from './express-coach-roof-profile';
import { WAGON_GLASS_ALPHA } from './wagon-glass';
const sides = [-1, 1],
  edge = 0x383630,
  felt = 0x928e84;
const end = coachLayoutX(g.length, E.bodyEnd);
function profile(x: number, length: number) {
  const half = expressRoofHalf(x) - 0.055;
  return Array.from({ length: 17 }, (_, i) => {
    const t = (i - 8) / 8;
    return p(
      coachLayoutX(length, x),
      half * t,
      3.945 - (3.945 - expressEave(x)) * t * t,
    );
  });
}
export function saxRoof(
  brown: number,
  centers: number[],
  length: number,
  electric = false,
) {
  const rows = [
    -9.31, -9.18, -8.84, -8.48, -8.14, 8.14, 8.48, 8.84, 9.18, 9.31,
  ].map((x) => profile(x, length));
  const last = length / 2 - 2.35;
  return [
    ...roofSheets(rows),
    ...sides.map((s) =>
      surface(
        s > 0
          ? profile(E.bodyEnd, length).reverse()
          : profile(-E.bodyEnd, length),
        brown,
        'coachPaint',
      ),
    ),
    ...vents(last, centers, electric),
  ];
}

export function saxEnd(s: number, brown: number, at = end) {
  const x = s * at;
  const panel = (y: number, z: number, w: number, h: number) =>
    box(x - 0.045, y, z, 0.09, w, h, brown, 'coachPaint');
  return [
    panel(-0.94, 1.3, 1.88, 0.64),
    panel(-0.94, 3.11, 1.88, 0.44),
    panel(-0.022, 1.94, 0.044, 1.17),
    ...sides.flatMap((i) => [
      panel(i * 0.48 - 0.065, 1.94, 0.13, 1.17),
      panel(i * 0.9 - 0.04, 1.94, 0.08, 1.17),
      ...endGlass(x, i),
      tube(
        p(x + s * 0.06, i * 0.45, 1.34),
        p(x + s * 0.06, i * 0.45, 3.25),
        0.024,
        edge,
      ),
    ]),
    tube(p(x + s * 0.06, 0, 1.31), p(x + s * 0.06, 0, 3.22), 0.016, edge),
    box(x + s * 0.084 - 0.03, -0.12, 1.84, 0.06, 0.115, 0.03, 0xb5a375),
  ];
}

function endGlass(x: number, i: number) {
  return [0.218, 0.703].map((y, j) => ({
    ...box(
      x - 0.012,
      i * y - (j ? 0.159 : 0.198),
      1.94,
      0.024,
      j ? 0.318 : 0.396,
      1.17,
      0x829694,
      'litGlass',
    ),
    alpha: WAGON_GLASS_ALPHA,
  }));
}

function vents(last: number, centers: number[], electric: boolean) {
  return [
    ...[-last, ...centers, last].flatMap((x) => [
      tube(p(x, 0, 3.93), p(x, 0, 4.055), 0.075, edge),
      tube(p(x, 0, 4.055), p(x, 0, 4.091), 0.111, 0x67665f),
    ]),
    ...(electric
      ? []
      : [
          tube(
            p(-last - 0.89, 0.23, 3.961),
            p(last + 0.89, 0.23, 3.961),
            0.018,
            edge,
          ),
        ]),
  ];
}

function roofSheets(rows: ReturnType<typeof profile>[]) {
  return rows.slice(1).flatMap((b, k) => {
    const a = rows[k];
    return [
      surface([a[0], a[16], b[16], b[0]], edge),
      ...a
        .slice(1)
        .map((q, i) => surface([a[i], b[i], b[i + 1], q], felt, 'coachRoof')),
      ...[0, 16].map((i) => tube(a[i], b[i], 0.027, edge)),
    ];
  });
}
