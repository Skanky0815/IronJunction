import { schwerinFinish, boardingAnchors } from './schwerin-model';
import { COACH_TEMPLATES } from '../shared/coach-templates';
import { coachLengthLayout, coachAxleBase } from './compartment-coach-length';
import { coachAttachmentAnchors } from './compartment-coach-anchors';
import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { coachBody } from './compartment-coach-body';
import { coachRoofs } from './compartment-coach-roof';
import { coachChassis } from './compartment-coach-chassis';
import { coachEnds } from './compartment-coach-ends';
import {
  COACH,
  COACH_LIVERIES,
  doorCenter,
  type CoachLivery,
} from './compartment-coach-spec';

export function coachParts(variant: CoachLivery) {
  const parts: Part[] = [
    {
      id: 'coach',
      origin: point(),
      shapes: [],
      anchors: {
        ...coachAnchors(variant),
        ...(variant === 'mffec3' ? boardingAnchors() : {}),
      },
    },
    ...coachChassis(),
    ...coachBody(variant),
    ...coachEnds(variant),
    ...coachRoofs(variant),
  ];
  return variant === 'mffec3' ? schwerinFinish(parts) : parts;
}
export function placedCoachParts(
  variant: CoachLivery,
  angle = 0,
  length = COACH_TEMPLATES[variant].length,
  drives: Record<string, number> = {},
) {
  return placeAssembly(
    {
      id: 'coach',
      parts: wagonDepthLayout(
        coachLengthLayout(
          coachParts(variant),
          length,
          coachAxleBase(variant, length),
        ),
        WAGON_ART_DEPTH,
      ),
    },
    drives,
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function coachAnchors(variant: CoachLivery) {
  return {
    ...coachAttachmentAnchors(),
    ...Object.fromEntries(
      [-1, 1].flatMap((side) =>
        COACH_LIVERIES[variant].classes.map((_, i) => [
          'boarding:' + i + ':' + side,
          point(doorCenter(i, variant), side * 1.45, COACH.floor),
        ]),
      ),
    ),
    ...Object.fromEntries(
      [-1, 1].flatMap((end) => [
        [`coupling:${end}`, point(end * 5.8, 0, 1.03)],
        [`couplingTrigger:${end}`, point(end * 6, 0, 1.03)],
        ...[-1, 1].flatMap((side) => [
          [`buffer:${end}:${side}`, point(end * 6, side * 0.875, 1.04)],
        ]),
      ]),
    ),
  };
}
