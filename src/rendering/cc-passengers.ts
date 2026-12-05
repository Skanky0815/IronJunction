import type { Vehicle } from '../shared/types';
import type { CcVariant } from './cc-spec';
import { ccSeatSlots } from './cc-interior';
import { waitingPeople } from './platform-waiting-slots';
import { placedSeatedPerson } from './station-seated-model';
import { COACH_SEAT_HEIGHT } from './compartment-coach-seats';
export function ccPassengerCount(v: Vehicle) {
  if (!v.capacity || !Number.isFinite(v.load)) return 0;
  return Math.ceil(Math.max(0, Math.min(1, v.load / v.capacity)) * 18);
}
export function ccPassengerParts(
  variant: CcVariant,
  count: number,
  seed: string,
) {
  const slots = ccSeatSlots(variant),
    compartments = [...new Set(slots.map((s) => s.compartment))];
  return compartments.flatMap((id, i) => {
    const group = slots.filter((s) => s.compartment === id);
    const amount =
      Math.floor(count / compartments.length) +
      Number(i < count % compartments.length);
    return waitingPeople(group, amount, seed).flatMap((person) => {
      const slot = group.find((s) => s.id === person.id)!;
      const kind =
        slot.klass === '1' && person.kind === 'worker'
          ? 'traveller'
          : person.kind;
      return placedSeatedPerson(
        kind,
        slot.position,
        slot.angle,
        person.palette,
        COACH_SEAT_HEIGHT,
      ).map((part) => ({ ...part, id: slot.id + ':' + part.id }));
    });
  });
}
