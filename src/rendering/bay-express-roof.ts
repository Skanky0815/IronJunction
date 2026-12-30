import { thirdClassRoof } from './bay-third-class';
import { point as p } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { bavarianCoaches, type BayVariant } from '../shared/bay-express';
const black = 0x303733;
const roof = 0x393a39;
export { roof as bayRoofColor };
function roofProfile(crown: number, x: number, half: number, edge: number) {
  return Array.from({ length: 17 }, (_, i) => {
    const a = ((i - 8) * Math.PI) / 16;
    return p(x, half * Math.sin(a), edge + (crown - edge) * Math.cos(a));
  });
}
type Profile = ReturnType<typeof roofProfile>;
function sheet(a: Profile, b: Profile) {
  if (a[0].x > b[0].x) return sheet(b, a);
  return a
    .slice(1)
    .map((q, i) => surface([a[i], b[i], b[i + 1], q], roof, 'roofingFelt'));
}
function cap(row: Profile, green: number) {
  return row
    .slice(1)
    .map((q, i) =>
      surface(
        [...(q.x > 0 ? [row[i], q] : [q, row[i]]), p(q.x, 0, 3.54)],
        green,
        'coachPaint',
      ),
    );
}
export function bayRoof(
  v: BayVariant | 'bay06',
  end: number,
  half: number,
  green: number,
) {
  return archedRoof(
    end,
    half,
    green,
    v === 'bay06' ? 3.69 : v === 'bay11' ? 3.86 : 3.96,
    v === 'bay06' ? [] : lamps(v, end),
    v === 'bay06',
  );
}
export function archedRoof(
  end: number,
  half: number,
  green: number,
  crown: number,
  fixtures: ReturnType<typeof lamps>,
  light = false,
  opening?: [number, number],
) {
  const profile = (x: number, w: number, h: number) =>
    roofProfile(crown, x, w, h);
  const rows = [-1, 1].map((s) => profile(s * end, half + 0.065, 3.42));
  return [
    ...(opening
      ? [
          ...sheet(rows[0], profile(opening[0], half + 0.065, 3.42)),
          ...sheet(profile(opening[1], half + 0.065, 3.42), rows[1]),
        ]
      : sheet(rows[0], rows[1])),
    ...[0, 16].map((j) => tube(rows[0][j], rows[1][j], 0.035, black)),
    ...[-1, 1].flatMap((s, i) => roofEnd(s, profile, end, rows[i], green)),
    ...fixtures,
  ].map((s) =>
    light && s.color === roof
      ? { ...s, color: 0xe6dfc9, material: 'coachRoof' as const }
      : s,
  );
}
function lamps(v: BayVariant, end: number) {
  const old = v === 'bay01';
  const xs = bavarianCoaches[v].centers.slice(1, -1);
  if (v === 'bay11') return thirdClassRoof(xs);
  return [
    ...xs.flatMap((x) => [
      tube(p(x, 0, 3.94), p(x, 0, 4.08), old ? 0.105 : 0.085, black),
      tube(p(x, 0, 4.08), p(x, 0, 4.115), old ? 0.145 : 0.11, 0x494941),
    ]),
    ...(old
      ? [
          tube(p(-end, 0.2, 4), p(end, 0.2, 4), 0.017, black),
          ...xs.map((x) => tube(p(x, 0.2, 4), p(x, 0, 4), 0.015, black)),
          ...[-5.8, -1.6, 2.5, 6.4].flatMap((x) =>
            [-1, 1].map((s) =>
              tube(p(x, s * 1.14, 3.73), p(x, s * 1.14, 3.86), 0.085, 0x686b60),
            ),
          ),
        ]
      : []),
  ];
}

function roofEnd(
  s: number,
  profile: (x: number, w: number, h: number) => Profile,
  end: number,
  row: Profile,
  green: number,
) {
  const shoulder = profile(s * (end + 0.34), 1.04, 3.46);
  const face = profile(s * (end + 1.04), 1.04, 3.54);
  const lip = profile(s * (end + 1.15), 1.04, 3.54);
  return [
    ...sheet(row, shoulder),
    ...sheet(shoulder, face),
    ...sheet(face, lip),
    ...cap(face, green),
    ...[0, 16].flatMap((j) => [
      tube(row[j], shoulder[j], 0.03, black),
      tube(shoulder[j], lip[j], 0.03, black),
    ]),
  ];
}
