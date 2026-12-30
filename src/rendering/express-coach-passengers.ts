import { expressSeatSlots } from './express-coach-anchors';
import type { ExpressModel } from './express-coach-spec';
import { expressVehicleVariant } from './express-coach-vehicle';
import type { Seating } from './seat-passengers';
import { evenSeats, passengerShare } from './seat-passengers';

export function expressPassengerParts(variant: ExpressModel, count: number) {
  return evenSeats(expressSeatSlots(variant), count);
}

const share = passengerShare(18);
export const EXPRESS_SEATING: Seating = {
  count: (v) =>
    Math.min(share(v), expressSeatSlots(expressVehicleVariant(v)!).length),
  parts: (v, count) => expressPassengerParts(expressVehicleVariant(v)!, count),
};
