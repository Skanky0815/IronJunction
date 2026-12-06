import type { CcVariant } from './cc-spec';
import { ccSeatSlots } from './cc-interior';
import { ccVehicleVariant } from './cc-vehicle';
import { COACH_SEAT_HEIGHT } from './compartment-coach-seats';
import type { Seating } from './seat-passengers';
import { compartmentSeats, passengerShare } from './seat-passengers';

export const ccPassengerCount = passengerShare(18);

export function ccPassengerParts(
  variant: CcVariant,
  count: number,
  seed: string,
) {
  return compartmentSeats(ccSeatSlots(variant), count, seed, COACH_SEAT_HEIGHT);
}

export const CC_SEATING: Seating = {
  count: ccPassengerCount,
  parts: (v, count) => ccPassengerParts(ccVehicleVariant(v), count, v.id),
};
