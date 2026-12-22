import { bay310Style, saxonStyle } from '../../shared/flat-wagon-variants';
import { workVariant } from '../../shared/work-wagon-variants';
import type { Offer } from '../../simulation/procurement';
import { wagonClass } from '../../simulation/wagon-classes';
import { coachFamily } from '../catalog/coach-families';
export type OfferFamily = { id: string; title: string; offers: Offer[] };
export function groupOfferFamilies(list: Offer[]): OfferFamily[] {
  const groups = new Map<string, OfferFamily>();
  for (const offer of list) {
    const key = wagonClass(offer.model)?.key ?? '';
    const family = bay310Style(key)
      ? { id: 'bay310', title: 'O / Oc · Bayern · Blatt 310' }
      : saxonStyle(key)
        ? { id: 'sax15', title: 'Sächsischer Rungenwagen · 15 t' }
        : workVariant(key)
          ? { id: 'x', title: 'X · Arbeitswagen' }
          : coachFamily(key);
    const id = family?.id ?? offer.model;
    if (!groups.has(id))
      groups.set(id, { id, title: family?.title ?? offer.label, offers: [] });
    groups.get(id)!.offers.push(offer);
  }
  return [...groups.values()];
}
