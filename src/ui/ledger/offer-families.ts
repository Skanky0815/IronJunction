import { locomotiveFamily } from '../../shared/locomotive-families';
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
    const family = locomotiveFamily(offer.model);
    const id =
      family?.id ??
      (workVariant(key) ? 'x' : (wagonFamily(key)?.id ?? offer.model));
    if (!groups.has(id))
      groups.set(id, {
        id,
        title: ['open-a1', 'lime-a7', 'coal-a6', 'coal-a10'].includes(id)
          ? offerTitle(offer) + ' · ' + id.slice(5).toUpperCase()
          : offerTitle(offer),
        offers: [],
      });
    const group = groups.get(id)!;
    group.offers.push(offer);
    if (family && group.offers.length > 1) group.title = family.title;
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
