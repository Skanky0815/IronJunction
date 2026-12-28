import { prussianDoorLining } from './express-coach-lining';
import { expressDoorWaistLine } from './express-coach-panel-lines';
import { box, tube, surface } from './platform-primitives';
import { point } from './modular/assembly';
import { relativePostShape } from './pwpost-doors';
import { expressEave } from './express-coach-roof-profile';
import { expressWindow } from './express-coach-windows';
import { sideWallWithOpening } from './wagon-glass';
import { EXPRESS as E, expressPart, expressColor } from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressEntrances(variant: ExpressVariant, lined = false) {
  return [-1, 1].flatMap((end) =>
    [-1, 1].flatMap((side) => [
      expressPart(`entrance-bay:${end}:${side}`, bay(variant, end, side)),
      door(variant, end, side, lined),
    ]),
  );
}
export function door(
  variant: ExpressVariant,
  end: number,
  side: number,
  lined = false,
) {
  const hinge = point(end * 9.16, side * (E.entranceHalfWidth + 0.03));
  return {
    ...expressPart(
      `entry-door:${end}:${side}`,
      [
        ...doorShapes(variant, end, side),
        ...(lined ? prussianDoorLining(variant, end * E.doorCenter, side) : []),
      ].map((s) => relativePostShape(s, hinge)),
      hinge,
    ),
    drive: `entry:${end}:${side}`,
    anchors: {
      hinge: point(0, 0, E.floor),
      threshold: point(-end * 0.34, 0, E.floor),
    },
  };
}
function doorShapes(variant: ExpressVariant, end: number, side: number) {
  const x = end * E.doorCenter,
    y = side * (E.entranceHalfWidth + 0.03);
  return [
    ...sideWallWithOpening(
      {
        at: y - 0.035,
        depth: 0.07,
        from: x - 0.34,
        to: x + 0.34,
        bottom: E.floor,
        top: E.floor + 2.05,
        color: expressColor(variant, x),
        material: 'coachPaint',
      },
      { from: x - 0.205, to: x + 0.205, bottom: 2.18, top: 3.11 },
    ),
    expressDoorWaistLine(x, 0.68, side),
    ...expressWindow(x, 0.41, side, false, E.entranceHalfWidth + 0.065),
    ...[-0.34, 0.34].map((dx) =>
      tube(
        point(x + dx, y + side * 0.055, 1.4),
        point(x + dx, y + side * 0.055, 3.28),
        0.015,
        E.black,
      ),
    ),
    box(x - end * 0.2, y + side * 0.1, 1.96, 0.09, 0.035, 0.025, 0xb6a47b),
  ];
}
function bay(variant: ExpressVariant, end: number, side: number) {
  const color = expressColor(variant, end * E.bodyEnd);
  const y = side * E.entranceHalfWidth - 0.05;
  return [
    ...jambs(end, y, color),
    bayPanel(
      end,
      8.48,
      E.bodyEnd,
      y,
      3.35,
      0.1,
      expressEave(8.48) - 3.35,
      color,
    ),
    ...reveal(end, side, color),
    ...[-0.43, 0.43].map((dx) => {
      const x = end * E.doorCenter + dx,
        gripY = side * (E.entranceHalfWidth + 0.14);
      return tube(point(x, gripY, 1.51), point(x, gripY, 2.11), 0.02, E.black);
    }),
  ];
}
function reveal(end: number, side: number, color: number) {
  const a = point(end * E.doorBayStart, side * E.halfWidth, E.floor);
  const b = point(end * 8.48, side * E.entranceHalfWidth, E.floor);
  const c = point(b.x, b.y, expressEave(b.x));
  const d = point(a.x, a.y, expressEave(a.x));
  const outer = [a, b, c, d];
  const inner = outer.map((p) => point(p.x, p.y - side * 0.09, p.z));
  return [
    surface(outer, color, 'coachPaint'),
    surface(inner.toReversed(), color, 'coachPaint'),
    ...outer.map((p, i) =>
      surface(
        [p, outer[(i + 1) % 4], inner[(i + 1) % 4], inner[i]],
        color,
        'coachPaint',
      ),
    ),
  ];
}
function bayPanel(
  end: number,
  a: number,
  b: number,
  y: number,
  z: number,
  depth: number,
  height: number,
  color: number,
) {
  return box(end < 0 ? -b : a, y, z, b - a, depth, height, color, 'coachPaint');
}

function jambs(end: number, y: number, color: number) {
  return [
    bayPanel(
      end,
      9.16,
      E.bodyEnd,
      y,
      E.floor,
      0.1,
      expressEave(E.bodyEnd) - E.floor,
      color,
    ),
  ];
}
