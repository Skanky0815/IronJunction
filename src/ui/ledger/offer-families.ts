import { workVariant } from '../../shared/work-wagon-variants';
import type { Offer } from '../../simulation/procurement';
import { wagonClass } from '../../simulation/wagon-classes';
import { wagonFamily } from '../catalog/wagon-families';
export type OfferFamily = { id: string; title: string; offers: Offer[] };
export function groupOfferFamilies(list: Offer[]): OfferFamily[] {
  const groups = new Map<string, OfferFamily>();
  for (const offer of list) {
    const key = wagonClass(offer.model)?.key ?? '';
    const family = workVariant(key)
      ? { id: 'x', title: 'X · Arbeitswagen' }
      : wagonFamily(key);
    const id = family?.id ?? offer.model;
    if (!groups.has(id))
      groups.set(id, { id, title: family?.title ?? offer.label, offers: [] });
    groups.get(id)!.offers.push(offer);
  }
  return [...groups.values()];
}
