import { isCiwlStudy } from '../shared/ciwl-studies';
import { ciwlRoof } from './ciwl-studies';
import { isDining } from '../shared/dining-coaches';
import { diningRoof } from './dining-roof';
import { solidPanel } from './profile-solids';
import { box, tube, surface } from './platform-primitives';
import { point } from './modular/assembly';
import {
  EXPRESS as E,
  expressWindows,
  expressPart,
  expressColor,
} from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
import {
  expressEndProgress,
  expressRoofHalf,
  expressRoofZ,
  expressClerestoryZ,
  expressRoofStations,
} from './express-coach-roof-profile';
export function expressRoof(variant: ExpressVariant) {
  if (isCiwlStudy(variant)) return ciwlRoof(variant);
  return isDining(variant) ? diningRoof(variant) : standardRoof(variant);
}
function standardRoof(variant: ExpressVariant) {
  return [
    expressPart('roof', shell(false)),
    expressPart(
      'eave-fascia',
      [-1, 1].flatMap((side) => fascia(variant, side)),
    ),
    expressPart('clerestory-roof', shell(true)),
    expressPart(
      'clerestory',
      [-1, 1].flatMap((side) => clerestory(variant, side)),
    ),
    ...[-1, 1].map((end) =>
      expressPart(`roof-end:${end}`, endCaps(variant, end)),
    ),
    expressPart(
      'roof-vents',
      variant === 'wl6u'
        ? sleeperVents()
        : Array.from({ length: 12 }, (_, i) =>
            tube(
              point(-8.1 + i * 1.47, 0, 4.06),
              point(-8.1 + i * 1.47, 0, 4.17),
              0.045,
              E.black,
            ),
          ),
    ),
  ];
}
function sleeperVents() {
  return expressWindows('wl6u').flatMap(({ x }) => [
    tube(point(x, 0, 4.04), point(x, 0, 4.17), 0.058, E.black),
    tube(point(x, 0, 4.16), point(x, 0, 4.2), 0.082, 0x353933),
  ]);
}
function roofPoint(x: number, t: number, upper: boolean) {
  const y = t * (upper ? 0.64 : expressRoofHalf(x));
  return point(x, y, upper ? expressClerestoryZ(x, y) : expressRoofZ(x, y));
}
function shell(upper: boolean) {
  return expressRoofStations.slice(1).flatMap((b, j) =>
    Array.from({ length: 16 }, (_, i) => {
      const a = expressRoofStations[j],
        t = -1 + i / 8,
        u = t + 1 / 8;
      return surface(
        [
          roofPoint(a, t, upper),
          roofPoint(b, t, upper),
          roofPoint(b, u, upper),
          roofPoint(a, u, upper),
        ],
        E.roof,
        'coachRoof',
      );
    }),
  );
}
function clerestory(variant: ExpressVariant, side: number) {
  return [
    ...expressRoofStations.slice(1).flatMap((b, i) => {
      const a = expressRoofStations[i],
        y = side * 0.58;
      const points = [
        point(a, y, expressRoofZ(a, y)),
        point(b, y, expressRoofZ(b, y)),
        point(b, y, clerestoryWallTop(b, y)),
        point(a, y, clerestoryWallTop(a, y)),
      ];
      return solidPanel(
        side > 0 ? points.toReversed() : points,
        point(0, -side * 0.045, 0),
        expressColor(variant, (a + b) / 2),
        'coachPaint',
      );
    }),
    ...Array.from({ length: 22 }, (_, i) => glazing(side, i)).flat(),
  ];
}
function glazing(side: number, i: number) {
  const x = -8.82 + (i * 17.64) / 22;
  return [
    box(x + 0.1, side * 0.61 - 0.012, 3.77, 0.54, 0.024, 0.13, 0x84938e),
    box(x + 0.1, side * 0.63 - 0.01, 3.79, 0.54, 0.02, 0.02, 0xb9c0b1),
    ...(i % 2
      ? []
      : [
          tube(
            point(x + 0.36, side * 0.65, 3.8),
            point(x + 0.36, side * 0.82, 3.8),
            0.065,
            E.black,
          ),
        ]),
  ];
}
function endCaps(variant: ExpressVariant, end: number) {
  const x = end * E.bodyEnd,
    color = expressColor(variant, x);
  const top = Array.from({ length: 17 }, (_, i) => {
    const y = -E.entranceHalfWidth + (i * E.entranceHalfWidth) / 8;
    return point(x, y, expressRoofZ(x, y) - 0.018);
  });
  return [
    surface(
      [
        point(x, -E.entranceHalfWidth, E.eaves),
        point(x, E.entranceHalfWidth, E.eaves),
        ...top.toReversed(),
      ],
      color,
      'coachPaint',
    ),
    surface(
      Array.from({ length: 17 }, (_, i) => {
        const y = -0.58 + (i * 0.58) / 8;
        return point(x, y, expressClerestoryZ(x, y) - 0.012);
      }).concat([
        point(x, 0.58, expressRoofZ(x, 0.58)),
        point(x, -0.58, expressRoofZ(x, -0.58)),
      ]),
      color,
      'coachPaint',
    ),
  ];
}

function fascia(variant: ExpressVariant, side: number) {
  const stations = [
    -E.bodyEnd,
    ...expressRoofStations.filter((x) => Math.abs(x) < E.bodyEnd),
    E.bodyEnd,
  ];
  return stations.slice(1).map((b, i) => {
    const a = stations[i];
    const y = (x: number) =>
      side *
      (E.halfWidth -
        (E.halfWidth - E.entranceHalfWidth) * expressEndProgress(x));
    return surface(
      [
        point(a, y(a), E.eaves),
        point(b, y(b), E.eaves),
        point(b, y(b), expressRoofZ(b, y(b)) - 0.018),
        point(a, y(a), expressRoofZ(a, y(a)) - 0.018),
      ],
      expressColor(variant, (a + b) / 2),
      'coachPaint',
    );
  });
}

const clerestoryWallTop = (x: number, y: number) =>
  Math.max(expressRoofZ(x, y) + 0.004, expressClerestoryZ(x, y) - 0.012);
