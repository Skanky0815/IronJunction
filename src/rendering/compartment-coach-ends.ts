import { roofEndCap } from './compartment-coach-roof-profile';
import { coachCabAccess } from './compartment-coach-access';
import { box, tube, surface } from './platform-primitives';
import { point } from './modular/assembly';
import { brakeCabInterior } from './brake-cab-interior';
import { coachRearAccess } from './compartment-coach-rear-access';
import {
  coachPart,
  COACH_LIVERIES,
  COACH_CAB,
  coachColor,
} from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';
import { endWallWithOpening, glazed, WAGON_GLASS } from './wagon-glass';

export function coachEnds(
  variant: CoachLivery,
  color: number = COACH_LIVERIES[variant].color,
) {
  return [
    coachPart('body-end:rear', endWall(-5.25, coachColor(variant, 0))),
    coachPart('body-end:front', endWall(COACH_CAB.start - 0.08, color)),
    coachPart('brake-cab', cabin(color)),
    brakeCabInterior(
      'coach:brake-cab-interior',
      'coach',
      point((COACH_CAB.start + COACH_CAB.end) / 2 - 0.08, 0, COACH_CAB.floor),
    ),
    coachRearAccess(coachColor(variant, 0)),
    ...coachCabAccess(),
  ];
}
function cabin(color: number) {
  const { start, halfWidth, floor } = COACH_CAB;
  return [
    ...cabBrackets(),
    ...cabGables(color),
    ...[-1, 1].flatMap((side) => cabinSide(side, color)),
    box(
      start,
      -halfWidth,
      floor,
      0.07,
      halfWidth * 2,
      3.97 - floor,
      color,
      'coachPaint',
    ),
    ...cabEndWindow(color),
  ];
}
function cabEndWindow(color: number) {
  const { end, halfWidth, floor } = COACH_CAB;
  return [
    ...endWallWithOpening(
      {
        at: end - 0.07,
        depth: 0.07,
        from: -halfWidth,
        to: halfWidth,
        bottom: floor,
        top: 3.97,
        color,
        material: 'coachPaint',
      },
      { from: -0.22, to: 0.22, bottom: 3.26, top: 3.76 },
    ),
    glazed(box(end - 0.035, -0.22, 3.26, 0.012, 0.44, 0.5, WAGON_GLASS)),
  ];
}
function cabinSide(side: number, color: number) {
  const c = COACH_CAB,
    y = side * c.halfWidth - 0.035;
  const panels = [
    [c.start, c.floor, c.doorStart - c.start, 3.97 - c.floor],
    [c.doorEnd, c.floor, c.end - c.doorEnd, 3.97 - c.floor],
    [c.doorStart, 3.86, c.doorEnd - c.doorStart, 0.11],
  ];
  return [
    ...panels.map(([x, z, width, height]) =>
      box(x, y, z, width, 0.07, height, color, 'coachPaint'),
    ),
    ...cabinDoor(side, color),
  ];
}
function cabinDoor(side: number, color: number) {
  const c = COACH_CAB,
    y = side * 0.654 - 0.015;
  return [
    box(
      c.doorStart,
      y,
      c.floor,
      c.doorEnd - c.doorStart,
      0.03,
      3.25 - c.floor,
      color,
      'coachPaint',
    ),
    glazed(box(c.doorStart + 0.035, y, 3.28, 0.43, 0.03, 0.49, WAGON_GLASS)),
    ...[c.doorStart, c.doorEnd - 0.035].map((x) =>
      box(x, y, c.floor, 0.035, 0.035, 3.86 - c.floor, color, 'coachPaint'),
    ),
    ...[3.25, 3.77].map((z) =>
      box(c.doorStart, y, z, 0.5, 0.035, 0.035, color, 'coachPaint'),
    ),
    doorHandle(side),
  ];
}

function doorHandle(side: number) {
  return box(
    COACH_CAB.doorEnd - 0.12,
    side * 0.69 - 0.01,
    3.15,
    0.08,
    0.02,
    0.025,
    0xb8a375,
  );
}

function cabBrackets() {
  const c = COACH_CAB;
  return [-0.46, 0.46].flatMap((y) => [
    box(
      c.start - 0.1,
      y - 0.035,
      c.floor - 0.15,
      c.end - c.start + 0.12,
      0.07,
      0.08,
      0x252a27,
    ),
    tube(
      point(c.start - 0.08, y, c.floor - 0.62),
      point(c.end - 0.1, y, c.floor - 0.1),
      0.027,
      0x252a27,
    ),
  ]);
}

function cabGables(color: number) {
  return [COACH_CAB.start, COACH_CAB.end].map((x) => {
    const points = [
      point(x, -0.61, 3.97),
      point(x, 0.61, 3.97),
      point(x, 0, 4.16),
    ];
    return surface(
      x === COACH_CAB.start ? points.reverse() : points,
      color,
      'coachPaint',
    );
  });
}

function endWall(x: number, color: number) {
  return [
    box(x, -1.4, 1.3, 0.08, 2.8, 2.06, color, 'coachPaint'),
    ...roofEndCap(x, 0.08, 1.4, 3.342, 1.52, 0.28, color),
  ];
}
