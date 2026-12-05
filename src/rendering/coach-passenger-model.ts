import { placedCoachSeats, COACH_SEAT_HEIGHT } from './compartment-coach-seats';
import { assemblyAnchor } from './modular/assembly';
import { waitingPeople } from './platform-waiting-slots';
import { placedSeatedPerson } from './station-seated-model';
export function coachPassengerParts(
  length: number,
  count: number,
  seed: string,
) {
  if (!count) return [];
  const interior = placedCoachSeats(length, [0, 2, 3, 4]);
  const slots = coachSeats(interior);
  return [
    ...interior,
    ...waitingPeople(slots, count, seed).flatMap((p) =>
      placedSeatedPerson(
        p.kind,
        p.position,
        slots.find((s) => s.id === p.id)!.angle,
        p.palette,
        COACH_SEAT_HEIGHT,
      ),
    ),
  ];
}

function coachSeats(interior: ReturnType<typeof placedCoachSeats>) {
  return [0, 2, 3, 4].flatMap((compartment) =>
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
