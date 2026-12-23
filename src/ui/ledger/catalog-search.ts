import { earlyKey, isG12 } from '../../shared/g12-family';
import { normalize, wagonMatches } from '../catalog/wagon-presentation';
import type { Railway } from '../../shared/railways';
import type { Offer } from '../../simulation/procurement';
import { groupOfferFamilies, type OfferFamily } from './offer-families';

export type OfferKind = Offer['kind'];
export const OFFER_KINDS: [OfferKind, string][] = [
  ['locomotive', 'Lokomotiven'],
  ['coach', 'Personen- und Gepäckwagen'],
  ['wagon', 'Güterwagen'],
];

function matches(offer: Offer, query: string) {
  return (
    (earlyKey(offer.model) && normalize('G 12.1').includes(query)) ||
    (isG12(offer.model) && normalize('G 12').includes(query)) ||
    wagonMatches(offer.model, query) ||
    [offer.label, offer.model].some((t) => normalize(t).includes(query))
  );
}

export function catalogFamilies(
  all: Offer[],
  kind: OfferKind,
  search: string,
  railway: Railway | null = null,
): OfferFamily[] {
  const query = normalize(search);
  return groupOfferFamilies(
    all.filter(
      (o) =>
        (query ? matches(o, query) : o.kind === kind) &&
        (!railway || o.suppliers.includes(railway)),
    ),
  );
}
