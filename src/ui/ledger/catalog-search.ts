import type { Railway } from '../../shared/railways';
import type { Offer } from '../../simulation/procurement';
import { groupOfferFamilies, type OfferFamily } from './offer-families';

export type OfferKind = Offer['kind'];
export const OFFER_KINDS: [OfferKind, string][] = [
  ['locomotive', 'Lokomotiven'],
  ['coach', 'Personen- und Gepäckwagen'],
  ['wagon', 'Güterwagen'],
];

const normalize = (text: string) =>
  text.toLocaleLowerCase('de').replace(/[\s.·-]+/g, '');

function matches(offer: Offer, family: OfferFamily, query: string) {
  return [offer.label, offer.model, family.title].some((t) =>
    normalize(t).includes(query),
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
    const hits = family.offers.filter((o) => matches(o, family, query));
    return hits.length ? [{ ...family, offers: hits }] : [];
  });
}
