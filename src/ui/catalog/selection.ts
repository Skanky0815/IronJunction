import type { Railway } from '../../shared/railways';
import { railways } from '../../shared/railways';
import type { CatalogEntry, Fact } from './catalog-entries';
import { matchingCatalogMember, matchingVariant } from './catalog-families';
import { modelPresentation } from './wagon-presentation';

export function administrationFacts(facts: Fact[], railway?: Railway): Fact[] {
  return railway
    ? facts.map((row) =>
        row[0] === 'Bahnverwaltung' ? [row[0], railways[railway]] : row,
      )
    : facts;
}
export function catalogSelection(
  entry: CatalogEntry,
  query: string,
  memberId?: string,
  variantId?: string,
) {
  const member =
    entry.members?.find((m) => m.id === memberId) ??
    matchingCatalogMember(entry, query) ??
    entry.members?.[0] ??
    entry;
  const variant =
    member.variants?.find((v) => v.id === variantId) ??
    member.variants?.[matchingVariant(member, query)];
  const current = variant ?? member;
  const brakeCab = variant?.brakeCab;
  const presentation =
    current.view ?? modelPresentation(current.portrait.model, brakeCab);
  return {
    member,
    variant,
    brakeCab,
    current,
    title: presentation?.title ?? member.title,
    subtitle: presentation?.variant ?? member.subtitle,
  };
}
