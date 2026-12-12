import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { flatWagonPart as part, FLAT_RED as red } from './flat-wagon-spec';
import { GML as S, GML_VENT_X } from './gml-spec';
export function gmlBody(shift: number) {
  return [
    part(
      'gml-floor',
      [box(-5.4, -1.34, 1.21, 10.8, 2.68, 0.09, 0x756b59, 'wagonInteriorWood')],
      point(-shift),
    ),
    ...[-1, 1].map((side) =>
      part('gml-side:' + side, sideWall(side), point(-shift)),
    ),
    ...[-1, 1].map((end) =>
      part('gml-end:' + end, endWall(end), point(-shift)),
    ),
    part('gml-roof', roof(), point(-shift)),
  ];
}
function sideWall(side: number) {
  const y = side * S.halfWidth - 0.04;
  return [
    ...[-5.4, 1.1].map((x) => box(x, y, 1.3, 4.3, 0.08, 2, red, 'wagonWood')),
    box(-1.1, y, 3.21, 2.2, 0.08, 0.09, red, 'wagonWood'),
    ...[-5.4, -4.25, -2.95, -1.1, 1.1, 2.95, 4.25, 5.4].map((x) =>
      box(
        x - 0.035,
        side * 1.425 - 0.025,
        1.24,
        0.07,
        0.05,
        2.08,
        red,
        'coachPaint',
      ),
    ),
    ...[1.25, 3.25].map((z) =>
      box(-5.44, side * 1.425 - 0.025, z, 10.88, 0.05, 0.06, red, 'coachPaint'),
    ),
    ...[-GML_VENT_X, GML_VENT_X].flatMap((x) => vent(x, side)),
  ];
}
function vent(x: number, side: number) {
  return [
    box(x - 0.36, side * 1.43 - 0.015, 2.87, 0.72, 0.03, 0.26, 0x39362b),
    ...[0, 1, 2, 3].map((i) =>
      box(
        x - 0.35,
        side * 1.46 - 0.02,
        2.88 + i * 0.065,
        0.7,
        0.04,
        0.046,
        red,
        'coachPaint',
      ),
    ),
  ];
}
function endWall(end: number) {
  const x = end * 5.4 - 0.04;
  return [
    box(x, -1.38, 1.3, 0.08, 2.76, 2, red, 'wagonWood'),
    ...[-1.34, 0, 1.34].map((y) =>
      box(
        end * 5.45 - 0.025,
        y - 0.035,
        1.25,
        0.05,
        0.07,
        2.06,
        red,
        'coachPaint',
      ),
    ),
    ...[-1, 1].map((side) =>
      tube(
        point(end * 5.48, side * 1.22, 1.55),
        point(end * 5.48, side * 1.22, 2.25),
        0.018,
        0x343b33,
      ),
    ),
    endCap(end),
  ];
}
function endCap(end: number) {
  const ring = Array.from({ length: 17 }, (_, i) => {
    const y = -1.43 + (i * 2.86) / 16;
    return point(end * 5.44, y, roofZ(y));
  });
  return surface(end > 0 ? ring : ring.reverse(), red, 'wagonWood');
}
function roofZ(y: number) {
  const rise = 0.75,
    radius = (1.43 ** 2 + rise ** 2) / (2 * rise);
  return 3.3 + rise - radius + Math.sqrt(Math.max(0, radius ** 2 - y ** 2));
}
function roof() {
  return Array.from({ length: 16 }, (_, i) => {
    const y = -1.43 + (i * 2.86) / 16,
      next = y + 2.86 / 16;
    return surface(
      [
        point(-5.49, y, roofZ(y)),
        point(5.49, y, roofZ(y)),
        point(5.49, next, roofZ(next)),
        point(-5.49, next, roofZ(next)),
      ],
      0x8c8a77,
      'wagonRoof',
    );
  });
}
