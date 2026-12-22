import type { CatalogEntry } from './catalog-entries';
import { wagonFamily } from './wagon-families';
export function groupCatalogFamilies(entries: CatalogEntry[]) {
  const seen = new Set<string>();
  return entries.flatMap((entry) => {
    const family = wagonFamily(entry.id);
    if (!family) return [entry];
    if (seen.has(family.id)) return [];
    seen.add(family.id);
    const members = family.keys.flatMap((id) =>
      entries.filter((e) => e.id === id),
    );
    if (members.length === 1 && entry.group === 'Güter')
      return [
        { ...entry, id: family.id, title: family.title, subtitle: entry.title },
      ];
    return [
      {
        ...members[0],
        variants: undefined,
        id: family.id,
        title: family.title,
        subtitle: [...new Set(members.map((m) => m.title))].join(' · '),
        members,
      },
    ];
  });
}
export function catalogMatches(entry: CatalogEntry, query: string): boolean {
  const q = query.trim().toLocaleLowerCase('de');
  return (
    `${entry.id} ${entry.title} ${entry.subtitle} ${entry.facts.find(([label]) => label === 'Baumuster')?.[1] ?? ''} ${entry.variants?.map((v) => `${v.id} ${v.label} ${v.portrait.model}`).join(' ') ?? ''}`
      .toLocaleLowerCase('de')
      .includes(q) || !!entry.members?.some((m) => catalogMatches(m, q))
  );
}
export function matchingCatalogMember(entry: CatalogEntry, query: string) {
  if (!query.trim()) return undefined;
  const q = query.trim().toLocaleLowerCase('de');
  return (
    entry.members?.find((m) => m.title.toLocaleLowerCase('de') === q) ??
    entry.members?.find((m) => catalogMatches(m, q))
  );
}
