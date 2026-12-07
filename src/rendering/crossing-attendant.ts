import { point, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { personnelParts } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { crossingWinchGrip } from './crossing-barrier-model';

export type CrossingAttendant = {
  visible: boolean;
  working: boolean;
  crank: number;
};

export function crossingAttendantParts(state: CrossingAttendant): Part[] {
  if (!state.visible) return [];
  const pose = attendantPose(state);
  return [
    { id: 'attendant', origin: point(0, 0.95), yaw: -Math.PI / 2, shapes: [] },
    ...personnelParts('driver', pose).map((p) => ({
      ...p,
      id: `attendant:${p.id}`,
      parent: p.parent ? `attendant:${p.parent}` : 'attendant',
    })),
  ];
}

function attendantPose(state: CrossingAttendant) {
  const p = personnelPose('driver');
  const hand = transform(
    crossingWinchGrip(state.crank),
    point(0.95, 0),
    Math.PI / 2,
  );
  return {
    ...p,
    shoulder: point(0.04, 0, 1.37),
    head: point(0.09, 0, 1.62),
    hands: state.working
      ? ([hand, point(0.48, -0.15, 1.03)] as typeof p.hands)
      : ([point(0.1, -0.23, 0.88), point(0.1, 0.23, 0.88)] as typeof p.hands),
    elbows: attendantElbows(state.working, hand.y),
  };
}

function attendantElbows(
  working: boolean,
  handY: number,
): ReturnType<typeof personnelPose>['elbows'] {
  return working
    ? [point(0.19, handY * 0.55 - 0.15, 1.12), point(0.22, -0.28, 1.12)]
    : [point(0.02, -0.25, 1.12), point(0.02, 0.25, 1.12)];
}
