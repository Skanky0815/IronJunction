import { schwerinModels } from '../shared/schwerin';
import { placedCoachSeats, COACH_SEAT_HEIGHT } from './compartment-coach-seats';
import { COACH_TEMPLATES } from '../shared/coach-templates';
import { assemblyAnchor } from './modular/assembly';
import type { Seating } from './seat-passengers';
import { randomSeats } from './seat-passengers';
import { coachPassengerCount } from './station-passenger-plan';

const COMPARTMENTS = [0, 2, 3, 4];

export function coachPassengerParts(
  length: number,
  count: number,
  seed: string,
  schwerin = false,
  six = false,
) {
  if (!count) return [];
  const compartments = schwerin
    ? [0, 2, 3, 4, 5]
    : six
      ? [0, 2, 3, 5]
      : COMPARTMENTS;
  const interior = placedCoachSeats(
    length,
    compartments,
    schwerin ? -1 : six ? 6 : 5,
  );
  return [
    ...interior,
    ...randomSeats(
      coachSeats(interior, compartments),
      count,
      seed,
      COACH_SEAT_HEIGHT,
    ),
  ];
}

export const COACH_SEATING: Seating = {
  count: coachPassengerCount,
  parts: (v, count) =>
    coachPassengerParts(
      v.length,
      count,
      v.id,
      v.model === schwerinModels.mffec3,
      v.model === COACH_TEMPLATES.el073.model,
    ),
};

function coachSeats(
  interior: ReturnType<typeof placedCoachSeats>,
  compartments: number[],
) {
  return compartments.flatMap((compartment) =>
    [-1, 1].map((side) => ({
      id: `seat:${compartment}:${side}:${side}`,
      position: assemblyAnchor(
        interior,
        'coach-interior',
        `seat:${compartment}:${side}:${side}`,
      )!,
      angle: side < 0 ? 0 : Math.PI,
    })),
  );
}
