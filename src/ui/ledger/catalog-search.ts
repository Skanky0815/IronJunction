import { normalize, wagonMatches } from '../catalog/wagon-presentation';
import { offerTitle } from './offer-families';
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
  const families = groupOfferFamilies(
    all.filter(
      (o) =>
        (query || o.kind === kind) &&
        (!railway || o.suppliers.includes(railway)),
    ),
  );
  if (!query) return families;
  return families.flatMap((family) => {
    const hits = family.offers.filter((o) => matches(o, query));
    return hits.length
      ? [{ ...family, title: offerTitle(hits[0]), offers: hits }]
      : [];
  });
}
