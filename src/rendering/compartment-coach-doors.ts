import { compartmentX } from '../shared/schwerin';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box } from './platform-primitives';
import { coachWindow } from './compartment-coach-windows';
import {
  COACH,
  COACH_DOOR_BOTTOM,
  coachColor,
  coachDoorX,
  COACH_LIVERIES,
  coachPart,
} from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';

export function coachDoors(variant: CoachLivery, side: number): Part[] {
  return Array.from(
    { length: COACH_LIVERIES[variant].classes.length },
    (_, i) => coachDoor(variant, side, i),
  );
}
function coachDoor(variant: CoachLivery, side: number, i: number): Part {
  const x = variant === 'mffec3' ? compartmentX(i) : coachDoorX(i),
    hinge = point(x - 0.34, side * 1.473, COACH_DOOR_BOTTOM);
  const local = (p: Vec3) => point(p.x - hinge.x, p.y - hinge.y, p.z - hinge.z);
  const shapes = doorShapes(x, side, coachColor(variant, i)).map((s) => ({
    ...s,
    from: local(s.from),
  }));
  return {
    ...coachPart(`door:${side}:${i}`, shapes, hinge),
    drive: `coachDoor:${side}:${i}`,
    anchors: {
      hinge: point(),
      handle: local(point(x + 0.29, side * 1.51, 2.05)),
      class:
        variant === 'mffec3'
          ? local(point(x, side * 1.515, 1.85))
          : local(point(x - 0.05, side * 1.52, 2.01)),
    },
  };
}
function doorShapes(x: number, side: number, color: number) {
  return [
    box(
      x - 0.34,
      side * 1.4 - 0.045,
      COACH_DOOR_BOTTOM,
      0.68,
      0.09,
      2.09 - COACH_DOOR_BOTTOM,
      color,
      'coachPaint',
    ),
    ...doorWindow(x, side, color),
    doorPanel(x, side, color),
    box(x + 0.22, side * 1.51 - 0.015, 2.05, 0.14, 0.03, 0.027, 0xb8a375),
  ];
}
function doorPanel(x: number, side: number, color: number) {
  const bottom = COACH_DOOR_BOTTOM + 0.07;
  return box(
    x - 0.33,
    side * 1.473 - 0.015,
    bottom,
    0.66,
    0.025,
    1.97 - bottom,
    color,
    'coachPaint',
  );
}

function doorWindow(x: number, side: number, color: number) {
  const y = side * 1.4 - 0.045;
  return [
    ...coachWindow(x - 0.24, side, 0.48, false).map((s) => ({
      ...s,
      from: point(s.from.x, s.from.y, s.from.z + 0.06),
      size: point(s.size.x, s.size.y, s.size.z - 0.12),
    })),
    ...[-0.34, 0.24].map((dx) =>
      box(x + dx, y, 2.15, 0.1, 0.09, 0.82, color, 'coachPaint'),
    ),
    box(x - 0.34, y, 2.09, 0.68, 0.09, 0.06, color, 'coachPaint'),
    box(x - 0.34, y, 2.97, 0.68, 0.09, 0.1, color, 'coachPaint'),
  ];
}

export function doorSill(x: number, side: number, color: number) {
  return box(
    x - 0.34,
    side * 1.3825 - 0.0625,
    COACH.floor,
    0.68,
    0.125,
    COACH.sillHeight,
    color,
    'coachPaint',
  );
}
