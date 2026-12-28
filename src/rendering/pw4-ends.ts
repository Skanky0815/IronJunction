import { PW4_ENTRY_X } from '../shared/baggage-steps';
import { endWallWithOpening, glazed } from './wagon-glass';
import { solidPanel } from './profile-solids';
import type { Vec3 } from './modular/assembly';
import { pw4Eave } from './pw4-roof-profile';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  expressEndLadders,
  gangwayRoofStep,
} from './express-coach-end-ladders';
import { EXPRESS } from './express-coach-spec';
import { pw4WindowBay } from './pw4-windows';
import { PW4 as P, pw4Part, type Pw4Variant } from './pw4-spec';
export function pw4Ends(
  variant: Pw4Variant,
  taper = P.taperStart,
  half = 1.445,
  cab?: (s: number) => ReturnType<typeof pw4Part>['shapes'],
) {
  return [-1, 1].flatMap((e) => [
    endWall(e, variant),
    ...[-1, 1].map((s) =>
      entrance(e, s, taper, half, e < 0 ? cab?.(s) : undefined),
    ),
    pw4Part(
      'end-fittings:' + e,
      [
        ...expressEndLadders(e, -1),
        ...expressEndLadders(e, 1),
        ...gangwayRoofStep(e),
      ],
      point(e * (P.end - EXPRESS.bodyEnd - 0.12)),
    ),
  ]);
}
function entrance(
  e: number,
  s: number,
  taper: number,
  half: number,
  panel?: ReturnType<typeof pw4Part>['shapes'],
) {
  const a = e > 0 ? P.taperEnd : -P.end,
    b = e > 0 ? P.end : -P.taperEnd;
  const shapes = pw4WindowBay(a, b, s, (a + b) / 2, 0.42, false);
  return pw4Part(`entry:${e}:${s}`, [
    ...entryShapes(shapes, a, b, s),
    ...(panel ?? entryTaper(e, s, taper, half)),
    ...entryFittings(e, s),
  ]);
}
const END_DOOR_GLASS = { from: -0.31, to: 0.31, bottom: 2.25, top: 3.03 };
function endDoor(e: number, v: Pw4Variant) {
  return v === 'gangway'
    ? gangwayDoor(e)
    : [
        box(
          e * (P.end + 0.055) - 0.018,
          -0.46,
          1.34,
          0.036,
          0.92,
          1.88,
          P.paint,
          'coachPaint',
        ),
        ...[1.65, 2.05].map((z) =>
          tube(
            point(e * (P.end + 0.11), -0.72, z),
            point(e * (P.end + 0.11), 0.72, z),
            0.021,
            P.black,
          ),
        ),
        box(e * (P.end + 0.22) - 0.13, -0.7, 1.33, 0.26, 1.4, 0.045, P.black),
      ];
}

function endWall(e: number, variant: Pw4Variant) {
  return pw4Part('end-wall:' + e, [
    ...endWallWithOpening(
      {
        at: e * P.end - 0.045,
        depth: 0.09,
        from: -P.endHalfWidth,
        to: P.endHalfWidth,
        bottom: P.floor,
        top: pw4Eave(),
        color: P.paint,
        material: 'coachPaint',
      },
      variant === 'gangway' ? END_DOOR_GLASS : [],
    ),
    ...endDoor(e, variant),
  ]);
}

function entryTaper(e: number, s: number, taper: number, half: number) {
  return pw4SidePanel(
    [
      point(e * taper, s * half, P.floor),
      point(e * P.taperEnd, s * (P.endHalfWidth + 0.045), P.floor),
      point(e * P.taperEnd, s * (P.endHalfWidth + 0.045), pw4Eave()),
      point(e * taper, s * half, P.eaves),
    ],
    s,
  );
}

function entryFittings(e: number, s: number) {
  return [
    ...[0.65, 0.94].map((z) =>
      box(
        e * PW4_ENTRY_X - 0.44,
        s * 1.1 - 0.16,
        z,
        0.88,
        0.32,
        0.055,
        P.black,
      ),
    ),
    ...[-0.3, 0.3].map((dx) =>
      tube(
        point(e * PW4_ENTRY_X + dx, s * 0.91, 1.3),
        point(e * PW4_ENTRY_X + dx, s * 1.12, 0.68),
        0.022,
        P.black,
      ),
    ),
    tube(
      point(e * 7.95, s * 1.02, 1.54),
      point(e * 7.95, s * 1.02, 2.25),
      0.021,
      P.black,
    ),
    box(e * PW4_ENTRY_X, s * 1.0 - 0.02, 1.98, 0.12, 0.04, 0.025, 0xb9a367),
  ];
}

function entryShapes(
  shapes: ReturnType<typeof pw4WindowBay>,
  a: number,
  b: number,
  s: number,
) {
  const shift = P.halfWidth - P.endHalfWidth;
  return [
    ...shapes
      .filter((shape) => shape.kind !== 'box' || shape.from.z !== 3.08)
      .map((shape) =>
        shape.kind === 'box'
          ? { ...shape, from: { ...shape.from, y: shape.from.y - s * shift } }
          : shape,
      ),
    ...pw4SidePanel(
      [
        point(a, s * (P.endHalfWidth + 0.045), 3.08),
        point(b, s * (P.endHalfWidth + 0.045), 3.08),
        point(b, s * (P.endHalfWidth + 0.045), pw4Eave()),
        point(a, s * (P.endHalfWidth + 0.045), pw4Eave()),
      ],
      s,
    ),
  ];
}

export function pw4SidePanel(points: Vec3[], side: number) {
  const a = points[0],
    b = points[1],
    c = points[2];
  const normal = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z);
  return solidPanel(
    normal * side > 0 ? points : points.toReversed(),
    point(0, -side * 0.06, 0),
    P.paint,
    'coachPaint',
  );
}

function gangwayDoor(e: number) {
  return [
    ...endWallWithOpening(
      {
        at: e * (P.end + 0.055) - 0.02,
        depth: 0.04,
        from: -0.46,
        to: 0.46,
        bottom: 1.32,
        top: 3.28,
        color: P.trim,
      },
      END_DOOR_GLASS,
    ),
    glazed(
      box(e * (P.end + 0.08) - 0.015, -0.31, 2.25, 0.03, 0.62, 0.78, P.glass),
    ),
  ];
}
