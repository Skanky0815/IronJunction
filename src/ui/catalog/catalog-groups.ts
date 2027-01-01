import { regionalEntry } from './wagon-entries';
import { locomotiveFamily } from '../../shared/locomotive-families';
import type { Railway } from '../../shared/railways';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { wagonClass } from '../../simulation/wagon-classes';
import type { CatalogEntry } from './catalog-entries';
import { locomotiveView, wagonView } from './catalog-names';
import {
  CATALOG_SECTIONS,
  catalogSection,
  type CatalogSectionId,
} from './catalog-taxonomy';

export type CatalogCard = CatalogEntry & {
  section: CatalogSectionId;
  members: CatalogEntry[];
};

const { compare } = new Intl.Collator('de', { numeric: true });

function since({ portrait }: CatalogEntry) {
  const c = locomotiveClass(portrait.model) ?? wagonClass(portrait.model);
  return c!.since;
}

function named(entry: CatalogEntry, family: CatalogEntry[]): CatalogEntry {
  const view =
    entry.portrait.kind === 'locomotive'
      ? locomotiveView(entry, family)
      : wagonView(entry.portrait.model);
  return {
    ...entry,
    view,
    title: view.title,
    subtitle: view.variant,
    variants: entry.variants?.map((v) => ({
      ...v,
      view: v.view ?? wagonView(v.portrait.model, v.brakeCab),
    })),
  };
}

function cardId(entry: CatalogEntry) {
  const { kind, model } = entry.portrait;
  return kind === 'locomotive'
    ? (locomotiveFamily(model)?.id ?? entry.id)
    : catalogSection(entry) + '-' + wagonView(model).title;
}

function card(id: string, family: CatalogEntry[]): CatalogCard {
  const members = family
    .map((entry) => named(entry, family))
    .sort((a, b) => since(a) - since(b) || compare(a.subtitle, b.subtitle));
  return { ...members[0], id, section: catalogSection(members[0]), members };
}

function compareCards(a: CatalogCard, b: CatalogCard) {
  const order = (c: CatalogCard) =>
    CATALOG_SECTIONS.findIndex((s) => s.id === c.section);
  const foreign = (c: CatalogCard) =>
    Number(
      c.portrait.kind === 'locomotive' && !c.title.startsWith(c.section + ' '),
    );
  return (
    order(a) - order(b) ||
    foreign(a) - foreign(b) ||
    compare(a.title, b.title) ||
    since(a) - since(b)
  );
}

export function catalogCards(
  entries: CatalogEntry[],
  railway: Railway | null = null,
): CatalogCard[] {
  const families = new Map<string, CatalogEntry[]>();
  for (const entry of entries) {
    if (railway && !entry.suppliers.includes(railway)) continue;
    const id = cardId(entry);
    families.set(id, [
      ...(families.get(id) ?? []),
      regionalEntry(entry, railway),
    ]);
  }
  return [...families].map(([id, f]) => card(id, f)).sort(compareCards);
}

export function cardsBySection(cards: CatalogCard[]) {
  return CATALOG_SECTIONS.map((section) => ({
    ...section,
    cards: cards.filter((c) => c.section === section.id),
  })).filter((section) => section.cards.length > 0);
}
