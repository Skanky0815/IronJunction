import { solidPanel } from './profile-solids';
import { pw4RoofHalf, pw4RoofZ, pw4RoofStations } from './pw4-roof-profile';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { PW4 as P, pw4Part } from './pw4-spec';
const z = pw4RoofZ;
export function pw4Roof() {
  return [
    pw4Part('roof', mainRoof()),
    pw4Part('roof-gables', [-1, 1].map(mainGable)),
    pw4Part(
      'lookout-roof',
      barrel(-1.275, 1.275, pw4RoofHalf(), P.eaves, 0.74),
    ),
    pw4Part('lookout-windows', [-1.275, 1.275].flatMap(lookout)),
    pw4Part(
      'vents',
      [-7, -4.8, 3, 6.6].flatMap((x) => [
        tube(point(x, 0, 3.64), point(x, 0, 3.78), 0.052, P.roof),
        tube(point(x, 0, 3.75), point(x, 0, 3.8), 0.085, P.roof),
      ]),
    ),
    pw4Part('stove-flue', [
      tube(point(7.05, 0.5, z(0.5)), point(7.05, 0.5, 3.9), 0.07, P.black),
    ]),
  ];
}
function barrel(a: number, b: number, w: number, base: number, rise: number) {
  return Array.from({ length: 24 }, (_, i) => {
    const y = -w + (i * w) / 12,
      v = y + w / 12,
      h = (t: number) => base + rise * (1 - (t / w) ** 2);
    return surface(
      [
        point(a, y, h(y)),
        point(b, y, h(y)),
        point(b, v, h(v)),
        point(a, v, h(v)),
      ],
      P.roof,
      'pw3Roof',
    );
  });
}
function cap(x: number, w: number, base: number, rise: number, color: number) {
  return surface(
    [
      point(x, -w, base),
      point(x, w, base),
      ...Array.from({ length: 23 }, (_, i) => {
        const y = w - ((i + 1) * w) / 12;
        return point(x, y, base + rise * (1 - (y / w) ** 2));
      }),
    ],
    color,
    'coachPaint',
  );
}
function lookout(x: number) {
  const base = P.eaves;
  return [
    ...lookoutFace(x, base),
    ...[-0.61, 0, 0.61].map((y) =>
      box(
        x - 0.018,
        y - 0.18,
        3.58,
        0.036,
        0.36,
        y === 0 ? 0.46 : 0.3,
        P.glass,
      ),
    ),
    ...[-0.82, -0.4, 0.4, 0.82].map((y) =>
      box(x - 0.03, y - 0.02, 3.55, 0.06, 0.04, 0.37, P.trim),
    ),
  ];
}

export function mainRoof() {
  const p = (x: number, t: number) =>
    point(x, t * pw4RoofHalf(x), pw4RoofZ(t * pw4RoofHalf(x), x));
  return pw4RoofStations.slice(1).flatMap((b, j) =>
    Array.from({ length: 24 }, (_, i) => {
      const a = pw4RoofStations[j],
        t = -1 + i / 12,
        u = t + 1 / 12;
      return surface([p(a, t), p(b, t), p(b, u), p(a, u)], P.roof, 'pw3Roof');
    }),
  );
}

export function mainGable(end: number) {
  const x = end * P.end,
    w = P.endHalfWidth;
  const points = [
    point(x, -w, P.eaves),
    point(x, w, P.eaves),
    ...Array.from({ length: 25 }, (_, i) => {
      const y = w - (i * w) / 12;
      return point(x, y, pw4RoofZ(y, x));
    }),
  ];
  return surface(end > 0 ? points : points.toReversed(), P.paint, 'coachPaint');
}

function lookoutFace(x: number, base: number) {
  const face = cap(x, pw4RoofHalf(), base, 0.74, P.paint);
  return solidPanel(
    x > 0 ? face.points : face.points.toReversed(),
    point(-Math.sign(x) * 0.035, 0, 0),
    P.paint,
    'coachPaint',
  );
}
