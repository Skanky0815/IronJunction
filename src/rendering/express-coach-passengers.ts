import { expressSeatSlots } from './express-coach-anchors';
import type { ExpressModel } from './express-coach-spec';
import { expressVehicleVariant } from './express-coach-vehicle';
import type { Seating } from './seat-passengers';
import { evenSeats, passengerShare } from './seat-passengers';

export function expressPassengerParts(variant: ExpressModel, count: number) {
  return evenSeats(expressSeatSlots(variant), count);
}

export const EXPRESS_SEATING: Seating = {
  count: passengerShare(18),
  parts: (v, count) => expressPassengerParts(expressVehicleVariant(v)!, count),
};
