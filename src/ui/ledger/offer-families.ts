import { workVariant } from '../../shared/work-wagon-variants';
import type { Offer } from '../../simulation/procurement';
import { wagonClass } from '../../simulation/wagon-classes';
import { wagonFamily } from '../catalog/wagon-families';
import { modelPresentation } from '../catalog/wagon-presentation';
export type OfferFamily = { id: string; title: string; offers: Offer[] };
export function offerTitle(offer: Offer) {
  return modelPresentation(offer.model)?.title ?? offer.label;
}
export function groupOfferFamilies(list: Offer[]): OfferFamily[] {
  const groups = new Map<string, OfferFamily>();
  for (const offer of list) {
    const key = wagonClass(offer.model)?.key ?? '';
    const id = workVariant(key) ? 'x' : (wagonFamily(key)?.id ?? offer.model);
    if (!groups.has(id))
      groups.set(id, { id, title: offerTitle(offer), offers: [] });
    groups.get(id)!.offers.push(offer);
  }
  return [...groups.values()];
}
export function offerVariant(offer: Offer) {
  return modelPresentation(offer.model)?.choice ?? offer.label;
}
export function offerName(offer: Offer) {
  const view = modelPresentation(offer.model);
  return view ? view.title + ' · ' + view.variant : offer.label;
}
