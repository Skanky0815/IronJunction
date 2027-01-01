import { A2_MODEL } from '../../shared/a2';
import { railwayIds, type Railway } from '../../shared/railways';
import { beerClass, esslingenClass } from '../../simulation/beer-class';
import { offers } from '../../simulation/procurement';
import type { Vehicle } from '../../shared/types';
import { catalogEntries } from '../../ui/catalog/catalog-source';
import {
  cardsBySection,
  catalogCards,
  type CatalogCard,
} from '../../ui/catalog/catalog-groups';
import {
  CATALOG_DIVISIONS,
  type CatalogDivisionId,
  type CatalogSectionId,
} from '../../ui/catalog/catalog-taxonomy';
import type { CatalogEntry, Fact } from '../../ui/catalog/catalog-entries';

export type FleetGroup = CatalogDivisionId;
type FleetVariant = Pick<Vehicle, 'model' | 'kind'> & {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  administration?: Vehicle['administration'];
  brakeCab?: boolean;
  facts: Fact[];
  suppliers: CatalogEntry['suppliers'];
  purchasable: boolean;
};
export type FleetEntry = {
  id: string;
  group: FleetGroup;
  title: string;
  subtitle: string;
  variants: FleetVariant[];
};

const entries = catalogEntries([beerClass, esslingenClass]);
const offered = new Set(offers().map((o) => o.model));

function memberVariants(
  member: CatalogEntry,
  railway: Railway | null,
): FleetVariant[] {
  return (member.variants ?? [member]).map((variant) => {
    const view = variant.view!;
    return {
      ...variant.portrait,
      id: variant.id,
      title: view.title,
      subtitle: view.variant,
      label: member.variants ? view.variant : view.label,
      brakeCab: 'brakeCab' in variant ? variant.brakeCab : undefined,
      facts: variant.facts,
      suppliers:
        member.portrait.model === A2_MODEL &&
        'brakeCab' in variant &&
        variant.brakeCab
          ? railwayIds
          : member.suppliers,
      purchasable: offered.has(variant.portrait.model),
      ...(railway &&
        variant.portrait.kind !== 'locomotive' && { administration: railway }),
    };
  });
}

const divisionOf = (section: CatalogSectionId) =>
  CATALOG_DIVISIONS.find((d) => d.sections.some((s) => s.id === section))!.id;

function fleetEntry(card: CatalogCard, railway: Railway | null): FleetEntry {
  return {
    id: card.id,
    group: divisionOf(card.section),
    title: card.title,
    subtitle: card.subtitle,
    variants: card.members.flatMap((m) => memberVariants(m, railway)),
  };
}

function sectionsFor(railway: Railway | null) {
  const sections = cardsBySection(catalogCards(entries, railway));
  return (group: FleetGroup) =>
    sections
      .filter((section) => divisionOf(section.id) === group)
      .map(({ id, title, cards }) => ({
        id,
        title,
        entries: cards.map((card) => fleetEntry(card, railway)),
      }));
}

export function fleetSections(group: FleetGroup, railway: Railway | null) {
  return sectionsFor(railway)(group);
}

export function fleetGroups(railway: Railway | null) {
  const byGroup = sectionsFor(railway);
  return CATALOG_DIVISIONS.flatMap(({ id, title }) => {
    const sections = byGroup(id);
    const cards = sections.flatMap((s) => s.entries);
    const count = cards.length;
    const variants = cards.reduce((sum, c) => sum + c.variants.length, 0);
    return count ? [{ id, title, sections, count, variants }] : [];
  });
}

export const fleetEntries = catalogCards(entries).map((card) =>
  fleetEntry(card, null),
);
