import { postCabDoor } from './pwpost-cab-door';
import { paramBox } from './asset-params';
import { pwpostVariant } from './pwpost-params';
import { point } from './modular/assembly';
import { brakeCabInterior } from './brake-cab-interior';
import { box, tube, surface } from './platform-primitives';
import { PWPOST as P, pwpostPart } from './pwpost-spec';
import { endWallWithOpening, glazed } from './wagon-glass';
const CAB_WINDOW = { from: -0.21, to: 0.21, bottom: 3.27, top: 3.78 };
export function postCabDoors(open: number, doorSide: number) {
  return [-1, 1].map((side) =>
    postCabDoor(side, !doorSide || side === doorSide ? open : 0),
  );
}
export function pwpostCab(open = 0, doorSide = 0, params = pwpostVariant()) {
  return [
    pwpostPart('cab-underplate', [
      paramBox(params.parts['cab-underplate'], P.black),
    ]),
    pwpostPart('cab', [
      ...cabShell(),
      ...[-1, 1].flatMap((side) => cabSupports(side)),
      ...cabWindow(),
    ]),
    ...postCabDoors(open, doorSide),
    brakeCabInterior(
      'pwpost:brake-cab-interior',
      'pwpost',
      point((P.cabStart + P.cabEnd) / 2 + 0.08, 0, P.cabFloor),
      Math.PI,
    ),
    cabRoof(),
  ];
}
function cabSupports(side: number) {
  return [
    box(-5.2, side * 0.58 - 0.04, 1.32, 0.66, 0.08, 0.08, P.black),
    tube(
      point(-5.13, side * 1.54, 0.8),
      point(-5.13, side * 0.65, 2.12),
      0.027,
      P.black,
    ),
    tube(
      point(-4.63, side * 1.54, 0.8),
      point(-4.63, side * 0.65, 2.12),
      0.027,
      P.black,
    ),
    ...Array.from({ length: 4 }, (_, i) =>
      box(
        -5.2,
        side * (1.46 - i * 0.22) - 0.1,
        0.94 + i * 0.3,
        0.65,
        0.2,
        0.05,
        P.black,
      ),
    ),
    ...cabHandrails(side),
  ];
}

function cabRoof() {
  return pwpostPart('cab-roof', [
    surface(
      [
        point(P.cabStart - 0.08, -0.68, 3.94),
        point(P.cabEnd + 0.08, -0.68, 3.94),
        point(P.cabEnd + 0.08, 0, 4.02),
        point(P.cabStart - 0.08, 0, 4.02),
      ],
      P.roof,
      'coachRoof',
    ),
    surface(
      [
        point(P.cabStart - 0.08, 0, 4.02),
        point(P.cabEnd + 0.08, 0, 4.02),
        point(P.cabEnd + 0.08, 0.68, 3.94),
        point(P.cabStart - 0.08, 0.68, 3.94),
      ],
      P.roof,
      'coachRoof',
    ),
  ]);
}

function cabHandrails(side: number) {
  return [
    tube(
      point(-5.25, side * 1.49, 1.05),
      point(-5.25, side * 1.49, 1.65),
      0.023,
      P.black,
    ),
    tube(
      point(-5.25, side * 1.49, 1.65),
      point(-5.25, side * 0.72, 2.9),
      0.023,
      P.black,
    ),
  ];
}

function cabShell() {
  return [
    box(
      P.cabStart,
      -0.76,
      P.cabFloor - 0.05,
      P.cabEnd - P.cabStart,
      1.52,
      0.05,
      P.black,
    ),
    ...cabOuterWall(),
    box(
      P.cabEnd - 0.07,
      -0.61,
      P.cabFloor,
      0.07,
      1.22,
      1.81,
      P.paint,
      'coachPaint',
    ),
    ...[-1, 1].flatMap(cabSideWalls),
  ];
}

function cabSideWalls(side: number) {
  const y = side * 0.61 - 0.03;
  return [
    cabPanel(P.cabStart, y, P.cabFloor, 0.085, 1.81),
    cabPanel(-4.62, y, P.cabFloor, P.cabEnd + 4.62, 1.81),
    cabPanel(-5.19, y, 3.84, 0.57, 0.09),
  ];
}
function cabPanel(
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
) {
  return box(x, y, z, width, 0.06, height, P.paint, 'coachPaint');
}

function cabWindow() {
  return [
    ...endWallWithOpening(
      {
        at: P.cabStart - 0.035,
        depth: 0.035,
        from: -0.24,
        to: 0.24,
        bottom: 3.24,
        top: 3.81,
        color: P.brass,
      },
      CAB_WINDOW,
    ),
    glazed(box(P.cabStart - 0.02, -0.21, 3.27, 0.012, 0.42, 0.51, 0x829490)),
  ];
}

function cabOuterWall() {
  return endWallWithOpening(
    {
      at: P.cabStart,
      depth: 0.07,
      from: -0.61,
      to: 0.61,
      bottom: P.cabFloor,
      top: P.cabFloor + 1.81,
      color: P.paint,
      material: 'coachPaint',
    },
    CAB_WINDOW,
  );
}
