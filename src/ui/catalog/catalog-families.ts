import { wagonClass } from '../../simulation/wagon-classes';
import type { CatalogEntry } from './catalog-entries';
import { normalize, wagonMatches } from './wagon-presentation';

function viewMatches(entry: CatalogEntry, query: string) {
  return [entry, ...(entry.variants ?? [])].some(
    ({ view }) =>
      view &&
      normalize(view.title + ' ' + view.variant).includes(normalize(query)),
  );
}
export function catalogMatches(entry: CatalogEntry, query: string): boolean {
  if (entry.members) return entry.members.some((m) => catalogMatches(m, query));
  if (viewMatches(entry, query)) return true;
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
    (entry.variants ?? [entry]).some((v) => {
      const c = wagonClass(v.portrait.model);
      return [c?.mark, c?.pattern].some((t) => normalize(t ?? '') === q);
    })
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
