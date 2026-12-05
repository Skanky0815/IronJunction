import { expressSeatSlots } from './express-coach-anchors';
import type { ExpressVariant } from './express-coach-spec';
import { placedSeatedPerson } from './station-seated-model';
export function expressPassengerParts(variant: ExpressVariant, count: number) {
  const slots = expressSeatSlots(variant);
  return Array.from({ length: Math.min(count, slots.length) }, (_, i) => {
    const seat = slots[Math.floor((i * slots.length) / Math.max(1, count))];
    return placedSeatedPerson(
      i % 2 ? 'lady' : 'traveller',
      seat.position,
      seat.angle,
    ).map((part) => ({ ...part, id: seat.id + ':' + part.id }));
  }).flat();
}
