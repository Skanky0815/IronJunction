import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { mainGable, mainRoof } from './pw4-roof';
import { pw4Part } from './pw4-spec';

const felt = 0xb9c0c0,
  edge = 0x535b56;
const height = (x: number) =>
  4.08 - 0.44 * Math.max(0, Math.abs(x) - 7.35) ** 2;
const stations = [
  -8.35, -8.16, -7.95, -7.7, -7.35, 7.35, 7.7, 7.95, 8.16, 8.35,
];

function crown() {
  return stations.slice(1).flatMap((b, i) => {
    const a = stations[i];
    const p = (x: number, y: number) =>
      point(x, y, height(x) - 0.07 * (y / 0.61) ** 2);
    return Array.from({ length: 6 }, (_, j) => {
      const y = ((j - 3) * 0.61) / 3,
        z = ((j - 2) * 0.61) / 3;
      return surface([p(a, y), p(b, y), p(b, z), p(a, z)], felt, 'pw3Roof');
    });
  });
}

function skylights(side: number) {
  const y = side * 0.55;
  return [
    box(-7.35, y - 0.03, 3.59, 14.7, 0.06, 0.43, edge),
    ...Array.from({ length: 18 }, (_, i) =>
      box(
        -7.1 + i * 0.8,
        side * 0.585 - 0.012,
        3.69,
        0.66,
        0.024,
        0.235,
        0x939e99,
      ),
    ),
    ...stations.slice(1).flatMap((b, i) => {
      const a = stations[i];
      if (a === -7.35) return [];
      const points = [
        point(a, y, 3.58),
        point(b, y, 3.58),
        point(b, y, height(b) - 0.055),
        point(a, y, height(a) - 0.055),
      ];
      return [surface(side < 0 ? points : points.reverse(), edge)];
    }),
  ];
}

function vents(side: number) {
  const y = side * 0.82;
  return [-6.6, -4.4, -3.6, 3.6, 4.4].flatMap((x) => [
    tube(point(x, y, 3.54), point(x, y, 3.79), 0.065, edge),
    tube(point(x, y, 3.78), point(x, y, 3.84), 0.126, 0x919999),
  ]);
}
export function postalRoof() {
  return [
    pw4Part(
      'roof',
      mainRoof().map((s) => ({ ...s, color: felt })),
    ),
    pw4Part('gables', [-1, 1].map(mainGable)),
    pw4Part('clerestory', [...crown(), ...[-1, 1].flatMap(skylights)]),
    pw4Part('vents', [
      ...[-1, 1].flatMap(vents),
      tube(point(3.12, 1, 3.48), point(3.12, 1, 3.95), 0.065, 0x262f30),
      tube(point(3.12, 1, 3.92), point(3.12, 1, 3.98), 0.115, 0x262f30),
    ]),
  ];
}
