import { locomotiveFamily } from '../../shared/locomotive-families';
import { wagonClass } from '../../simulation/wagon-classes';
import type { CatalogEntry } from './catalog-entries';
import { wagonFamily } from './wagon-families';
import { normalize, wagonMatches } from './wagon-presentation';

export function groupCatalogFamilies(entries: CatalogEntry[]): CatalogEntry[] {
  const seen = new Set<string>();
  return entries.flatMap((entry) => {
    const family =
      locomotiveFamily(entry.portrait.model) ?? wagonFamily(entry.id);
    if (!family) return [entry];
    if (seen.has(family.id)) return [];
    seen.add(family.id);
    const members = family.keys.flatMap((id) =>
      entries.filter((e) => e.id === id),
    );
    return [{ ...members[0], id: family.id, members }];
  });
}
export function catalogMatches(entry: CatalogEntry, query: string): boolean {
  if (entry.members) return entry.members.some((m) => catalogMatches(m, query));
  if (entry.portrait.kind === 'locomotive')
    return (entry.id + ' ' + entry.title + ' ' + entry.subtitle)
      .toLocaleLowerCase('de')
      .includes(query.trim().toLocaleLowerCase('de'));
  if (entry.variants)
    return entry.variants.some(
      (v) =>
        v.id === query || wagonMatches(v.portrait.model, query, v.brakeCab),
    );
  return wagonMatches(entry.portrait.model, query);
}
export function exactCatalogMatch(entry: CatalogEntry, query: string): boolean {
  if (entry.members)
    return entry.members.some((m) => exactCatalogMatch(m, query));
  const q = normalize(query);
  return (
    normalize(entry.title) === q ||
    (entry.variants ?? [entry]).some(
      (v) => normalize(wagonClass(v.portrait.model)?.mark ?? '') === q,
    )
  );
}
export function matchingCatalogMember(entry: CatalogEntry, query: string) {
  if (!query.trim()) return undefined;
  return (
    entry.members?.find((m) => exactCatalogMatch(m, query)) ??
    entry.members?.find((m) => catalogMatches(m, query))
  );
}
export function matchingVariant(entry: CatalogEntry, query: string) {
  const variants = entry.variants ?? [];
  const exact = variants.findIndex((v) =>
    [
      v.id,
      v.label,
      v.portrait.model,
      wagonClass(v.portrait.model)?.mark ?? '',
    ].some((a) => normalize(a) === normalize(query)),
  );
  if (exact >= 0) return exact;
  return Math.max(
    0,
    variants.findIndex((v) =>
      wagonMatches(v.portrait.model, query, v.brakeCab),
    ),
  );
}
