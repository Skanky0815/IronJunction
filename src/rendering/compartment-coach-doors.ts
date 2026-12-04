import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box } from './platform-primitives';
import { coachWindow } from './compartment-coach-windows';
import { coachColor, coachDoorX, coachPart } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';

export function coachDoors(variant: CoachLivery, side: number): Part[] {
  return Array.from({ length: 5 }, (_, i) => coachDoor(variant, side, i));
}
function coachDoor(variant: CoachLivery, side: number, i: number): Part {
  const x = coachDoorX(i),
    hinge = point(x - 0.34, side * 1.473, 1.47);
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
      class: local(point(x - 0.05, side * 1.52, 2.01)),
    },
  };
}
function doorShapes(x: number, side: number, color: number) {
  return [
    box(
      x - 0.34,
      side * 1.4 - 0.045,
      1.47,
      0.68,
      0.09,
      0.62,
      color,
      'coachPaint',
    ),
    ...coachWindow(x - 0.3, side, 0.6, false),
    doorPanel(x, side, color),
    box(x + 0.22, side * 1.51 - 0.015, 2.05, 0.14, 0.03, 0.027, 0xb8a375),
  ];
}
function doorPanel(x: number, side: number, color: number) {
  return box(
    x - 0.33,
    side * 1.473 - 0.015,
    1.54,
    0.66,
    0.025,
    0.43,
    color,
    'coachPaint',
  );
}
