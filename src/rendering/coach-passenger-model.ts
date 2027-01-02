import { schwerinModels, compartmentX } from '../shared/schwerin';
import { placedCoachSeats, COACH_SEAT_HEIGHT } from './compartment-coach-seats';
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
) {
  if (!count) return [];
  const compartments = schwerin ? [0, 2, 3, 4, 5] : COMPARTMENTS;
  const interior = placedCoachSeats(
    length,
    compartments,
    schwerin ? compartmentX : undefined,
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
