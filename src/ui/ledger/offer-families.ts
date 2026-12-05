import type { Offer } from '../../simulation/procurement';
import { wagonClass } from '../../simulation/wagon-classes';
import { coachFamily } from '../catalog/coach-families';
export type OfferFamily = { id: string; title: string; offers: Offer[] };
export function groupOfferFamilies(list: Offer[]): OfferFamily[] {
  const groups = new Map<string, OfferFamily>();
  for (const offer of list) {
    const family = coachFamily(wagonClass(offer.model)?.key ?? '');
    const id = family?.id ?? offer.model;
    if (!groups.has(id))
      groups.set(id, { id, title: family?.title ?? offer.label, offers: [] });
    groups.get(id)!.offers.push(offer);
  }
  return [...groups.values()];
}
