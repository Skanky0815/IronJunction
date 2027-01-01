import { diningCars, type Dining } from '../shared/dining-coaches';
import { expressPart, EXPRESS as E } from './express-coach-spec';
import { expressEave, expressRoofHalf } from './express-coach-roof-profile';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const sides = [-1, 1];
const stations = [
  -9.31, -9.18, -8.82, -8.48, -8.14, 8.14, 8.48, 8.82, 9.18, 9.31,
];
const slate = (v: Dining) => (v === 'wr4u' ? 0x565652 : 0x777672);
const level = (v: Dining, x: number, y: number) =>
  expressEave(x) +
  (v === 'wr4u' ? 0.255 : 0.31) *
    Math.sqrt(Math.max(0, 1 - (y / expressRoofHalf(x)) ** 2));
const crown = (v: Dining) => (v === 'wr4u' ? 3.88 : 4.03);
function shell(v: Dining) {
  const at = (x: number, i: number) => {
    const y = Math.sin((Math.PI * i) / 16) * expressRoofHalf(x);
    return p(x, y, level(v, x, y));
  };
  return stations.slice(1).flatMap((b, j) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = stations[j],
        k = i - 8;
      return surface(
        [at(a, k), at(b, k), at(b, k + 1), at(a, k + 1)],
        slate(v),
      );
    }),
  );
}
function fascia(v: Dining, s: number) {
  return stations.slice(1).flatMap((b, i) => {
    const a = stations[i];
    const rim = (x: number, h: number) =>
      p(x, s * expressRoofHalf(x), expressEave(x) + h);
    const wall = (x: number, top: boolean) => {
      const y = s * (expressRoofHalf(x) - 0.14);
      return p(x, y, top ? level(v, x, y) : E.eaves);
    };
    return [
      surface([rim(a, 0), rim(b, 0), rim(b, -0.047), rim(a, -0.047)], slate(v)),
      surface(
        [wall(a, false), wall(b, false), wall(b, true), wall(a, true)],
        diningCars[v].color,
        'coachPaint',
      ),
    ];
  });
}
function endCap(v: Dining, d: number) {
  const x = d * E.bodyEnd,
    w = E.entranceHalfWidth;
  const arch = Array.from({ length: 13 }, (_, i) => {
    const y = w * (i / 6 - 1);
    return p(x, y, level(v, x, y));
  });
  return expressPart('roof-end:' + d, [
    surface(
      [p(x, -w, E.eaves), ...arch, p(x, w, E.eaves)],
      diningCars[v].color,
      'coachPaint',
    ),
  ]);
}
function lantern(v: Dining) {
  const end = v === 'wr4u' ? 8.79 : 9.02;
  const at = (x: number, y: number) =>
    p(x, y, crown(v) + 0.065 * (1 - (y / 0.65) ** 2));
  const span = [-end - 0.18, -end, end, end + 0.18];
  const profile = (x: number, y: number) =>
    Math.abs(x) > end ? p(x, y, level(v, x, y) + 0.012) : at(x, y);
  return span.slice(1).flatMap((b, i) =>
    Array.from({ length: 10 }, (_, k) => {
      const a = span[i],
        y = (k - 5) * 0.13;
      return surface(
        [
          profile(a, y),
          profile(b, y),
          profile(b, y + 0.13),
          profile(a, y + 0.13),
        ],
        slate(v),
      );
    }),
  );
}
function lanternSide(v: Dining, s: number) {
  const end = v === 'wr4u' ? 8.79 : 9.02;
  const edge = end + 0.18,
    y = s * 0.58;
  const lower = (x: number) => p(x, y, level(v, x, y) - 0.015);
  const points = [
    ...[-edge, -8.82, -8.48, -8.14, 8.14, 8.48, 8.82, edge].map(lower),
    p(edge, y, level(v, edge, y) + 0.012),
    p(end, y, crown(v)),
    p(-end, y, crown(v)),
    p(-edge, y, level(v, edge, y) + 0.012),
  ];
  return [
    surface(points, 0x353534),
    box(-end, y - 0.025, crown(v) - 0.027, 2 * end, 0.05, 0.03, slate(v)),
    ...Array.from({ length: 20 }, (_, i) => vent(v, s, i)).flat(),
  ];
}
function vent(v: Dining, s: number, i: number) {
  const x = (i - 9.5) * 0.81,
    z = crown(v) - 0.19;
  const flap = v === 'wr6u' && i % 3 !== 0;
  return [
    box(
      x - 0.345,
      s * 0.594 - 0.012,
      z,
      0.69,
      0.024,
      0.132,
      flap ? 0x232524 : 0x646e6a,
    ),
    ...(flap
      ? [
          surface(
            [
              p(x - 0.345, s * 0.61, z + 0.13),
              p(x + 0.345, s * 0.61, z + 0.13),
              p(x + 0.345, s * 0.73, z + 0.045),
              p(x - 0.345, s * 0.73, z + 0.045),
            ],
            slate(v),
          ),
        ]
      : []),
  ];
}
export function diningRoof(v: Dining) {
  const z = crown(v) + 0.05;
  return [
    expressPart('roof', shell(v)),
    expressPart(
      'eave-fascia',
      sides.flatMap((s) => fascia(v, s)),
    ),
    expressPart('clerestory-roof', lantern(v)),
    expressPart(
      'clerestory',
      sides.flatMap((s) => lanternSide(v, s)),
    ),
    ...sides.map((d) => endCap(v, d)),
    expressPart('roof-vents', [
      tube(p(6.6, 0, z), p(6.6, 0, z + 0.115), 0.17, E.black),
      tube(p(6.6, 0, z + 0.1), p(6.6, 0, z + 0.135), 0.2, slate(v)),
    ]),
  ];
}
