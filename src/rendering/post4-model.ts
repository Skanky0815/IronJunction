import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { EXPRESS } from './express-coach-spec';
import { pw4Frame } from './pw4-frame';
import { pw4Floor } from './pw4-body';
import { pw4Ends } from './pw4-ends';
import { pw4Part, PW4 } from './pw4-spec';
import { pw4Anchors } from './pw4-anchors';
import { pw4Parcels } from './pw4-parcels';
import { pw4GangwayParts } from './pw4-gangways';
import type { ExpressGangways } from './express-coach-gangway';
import { postWindowWall } from './pwpost-windows';
import { pwpostDoors } from './pwpost-doors';
import { postalRoof } from './post4-roof';

const doors = [-1.72, 2.14],
  trim = 0x273b30;
const sides = [-1, 1];
function paint(p: Part): Part {
  return {
    ...p,
    shapes: p.shapes.map((s) => {
      if (s.material === 'coachPaint' || s.color === PW4.paint)
        return { ...s, color: EXPRESS.green };
      if (s.color === PW4.trim) return { ...s, color: trim };
      return s;
    }),
  };
}
function wall(side: number) {
  const y = side * 1.46;
  const bays = [
    [-7.3, -6.27, -7.04, 0.5],
    [-6.27, -4.55, -6.08, 0.61],
    [-4.55, -2.31, -2.96, 0.59],
    [-1.13, 1.55, -0.05, 0.6],
    [2.73, 7.3, 5.62, 0.61],
  ];
  return pw4Part('postal-wall:' + side, [
    ...bays.flatMap(([a, b, x, w], i) =>
      postWindowWall(a, b, side, x, w, i !== 0),
    ),
    frosted(y),
    ...[
      [-7.3, -2.31],
      [-1.13, 1.55],
      [2.73, 7.3],
    ].flatMap(([a, b]) => [
      box(a, y - 0.018, 2.035, b - a, 0.036, 0.047, trim),
      box(a, y - 0.018, 1.31, b - a, 0.036, 0.045, trim),
    ]),
    box(-5.27, y - 0.022, 2.31, 0.28, 0.044, 0.18, 0x87a5ae),
    box(-5.25, y - 0.036, 2.16, 0.24, 0.072, 0.08, 0xbfad74),
    ...doors.flatMap((x) => steps(x, side)),
  ]);
}
function steps(x: number, side: number) {
  const y = side * 1.47;
  return [
    ...[0.59, 0.92].map((z) =>
      box(x - 0.48, y - 0.14, z, 0.96, 0.28, 0.05, PW4.black),
    ),
    ...[-0.38, 0.38].map((dx) =>
      tube(
        point(x + dx, y, 0.6),
        point(x + dx, side * 1.29, 1.25),
        0.026,
        PW4.black,
      ),
    ),
  ];
}
export function postalAnchors() {
  const anchors = pw4Anchors();
  for (const [i, x] of doors.entries())
    for (const side of sides) {
      anchors[`loading:${i}:${side}`] = point(x, side * 1.4, 1.3);
      for (const leaf of sides)
        anchors[`hinge:${side}:${i}:${leaf}`] = point(
          x + leaf * 0.59,
          side * 1.48,
          1.3,
        );
    }
  return anchors;
}
export function postalDoors(open: number, side = 0) {
  return pwpostDoors(open, side, doors).map((p) =>
    paint({
      ...p,
      id: p.id.replace('pwpost:door:', 'pw4:postal-door:'),
      parent: 'pw4',
    }),
  );
}
export function postalParts(
  open: number,
  loaded: boolean,
  connections: ExpressGangways,
): Part[] {
  return [
    { id: 'pw4', origin: point(), shapes: [], anchors: postalAnchors() },
    ...pw4Frame(true),
    pw4Floor(0.13),
    ...sides.map(wall).map(paint),
    ...pw4Ends('gangway').map(paint),
    ...pw4GangwayParts('gangway', connections),
    ...postalRoof().map(paint),
    ...postalDoors(open),
    ...(loaded ? pw4Parcels(doors) : []),
  ];
}

function frosted(y: number) {
  return box(
    -7.04,
    y - 0.008,
    2.12,
    0.5,
    0.016,
    0.99,
    0xd7d3c3,
    'coachFrostedGlass',
  );
}
