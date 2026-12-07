import type { CatalogEntry } from './catalog-entries';
import { coachFamily } from './coach-families';
export function groupCatalogFamilies(entries: CatalogEntry[]) {
  const seen = new Set<string>();
  return entries.flatMap((entry) => {
    const family = wagonFamily(entry.id) ?? coachFamily(entry.id);
    if (!family) return [entry];
    if (seen.has(family.id)) return [];
    seen.add(family.id);
    const members = family.keys.flatMap((id) =>
      entries.filter((e) => e.id === id),
    );
    return [
      {
        ...entry,
        id: family.id,
        title: family.title,
        subtitle: [...new Set(members.map((m) => m.title))].join(' · '),
        members,
      },
    ];
  });
}
const WAGON_FAMILIES = [
  { id: 'bolster-pairs', title: 'Drehschemelpaare', keys: ['hh', 'hhcab'] },
  {
    id: 'prussian-stake-wagons',
    title: 'Preußische Rungenwagen II d 5',
    keys: ['smlpr', 'smlprcab'],
  },
];
function wagonFamily(id: string) {
  return WAGON_FAMILIES.find((family) => family.keys.includes(id));
}
export function catalogMatches(entry: CatalogEntry, query: string): boolean {
  const q = query.trim().toLocaleLowerCase('de');
  return (
    `${entry.id} ${entry.title} ${entry.subtitle} ${entry.facts.find(([label]) => label === 'Baumuster')?.[1] ?? ''}`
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
