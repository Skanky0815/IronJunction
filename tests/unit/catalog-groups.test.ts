import { describe, expect, it } from 'vitest';
import { fleetEntries, fleetSections } from '../../src/site/landing/fleet-data';
import { beerClass, esslingenClass } from '../../src/simulation/beer-class';
import { finishedLocomotive } from '../../src/simulation/finished-vehicles';
import {
  locomotiveClasses,
  locomotiveGroup,
} from '../../src/simulation/locomotive-classes';
import type { CatalogEntry } from '../../src/ui/catalog/catalog-entries';
import {
  cardsBySection,
  catalogCards,
} from '../../src/ui/catalog/catalog-groups';
import { catalogEntries } from '../../src/ui/catalog/catalog-source';
import { CATALOG_SECTIONS } from '../../src/ui/catalog/catalog-taxonomy';

const cards = catalogCards(catalogEntries());
const variantIds = (entries: CatalogEntry[]) =>
  entries.flatMap((e) => (e.variants ?? [e]).map((v) => v.id));
const cardOf = (id: string) =>
  cards.find((c) => variantIds(c.members).includes(id))!;
const titles = (section: string) =>
  cards.filter((c) => c.section === section).map((c) => c.title);

describe('Gliederung von Fahrzeugkatalog und Fuhrpark', () => {
  it('führt jede fertige Lok genau einmal unter ihrer Lokgruppe', () => {
    for (const c of locomotiveClasses.filter(finishedLocomotive)) {
      const found = cards.filter((e) => e.members.some((m) => m.id === c.key));
      expect(found, c.key).toHaveLength(1);
      expect(found[0].section, c.key).toBe(locomotiveGroup(c));
    }
  });

  it('verliert und verdoppelt keine Variante', () => {
    const all = catalogEntries();
    expect(variantIds(cards.flatMap((c) => c.members)).sort()).toEqual(
      variantIds(all).sort(),
    );
    const showcase = catalogEntries([beerClass, esslingenClass]);
    expect(
      fleetEntries.flatMap((e) => e.variants.map((v) => v.id)).sort(),
    ).toEqual(variantIds(showcase).sort());
    expect(variantIds(showcase).length).toBeGreaterThan(variantIds(all).length);
  });

  it('sortiert Gattungen natürlich und Bauarten nach Baujahr', () => {
    expect(titles('S')).toEqual([
      'S 1',
      'S 2',
      'S 3',
      'S 3/6',
      'S 4',
      'S 5.1',
      'S 5.2',
      'S 6',
      'S 7',
      'S 9',
      'S 10',
      'S 10.1',
      'S 10.2',
      'VIII V1',
      'XVIII H',
    ]);
    expect(cardOf('c4u').members.map((m) => m.id)).toEqual([
      'sax1808',
      'c4u',
      'bay11',
    ]);
    const order = CATALOG_SECTIONS.map((s) => s.id);
    const shown = cards.map((c) => order.indexOf(c.section));
    expect(shown).toEqual([...shown].sort((a, b) => a - b));
  });

  it.each([
    ['smlpr', 'stake', 'Sml'],
    ['bay356', 'stake', 'Sml'],
    ['smlru-cab', 'stake', 'Sml (Ru)'],
    ['hhcab', 'stake', 'HH'],
    ['gml', 'covered', 'Gml'],
    ['gmlcab', 'covered', 'Gml'],
    ['iic13', 'covered', 'G'],
    ['ot', 'open', 'Ot'],
    ['nm', 'special', 'Nm'],
    ['fischwagen', 'special', 'Fischwagen'],
    ['kessel-cab', 'tank', 'P'],
    ['c3', 'compartment', 'C3'],
    ['sax3322', 'compartment', 'C4'],
    ['ab4u', 'corridor', 'AB4ü'],
    ['badBCi95', 'corridor', 'BCi'],
    ['badBi98', 'corridor', 'Bi'],
    ['badBi12', 'corridor', 'Bi'],
    ['badCid87', 'corridor', 'Cid'],
    ['badCi92', 'corridor', 'Ci'],
    ['badCi10', 'corridor', 'Ci'],
    ['badCi01', 'corridor', 'Ci'],
    ['badBCi11', 'corridor', 'BCi'],
    ['badDi11', 'corridor', 'Di'],
    ['prPPost86', 'mail', 'PPost'],
    ['prPwi99', 'baggage', 'Pwi'],
    ['prAB91', 'compartment', 'AB'],
    ['prBC91Car', 'compartment', 'BC'],
    ['prC91', 'compartment', 'C'],
    ['prAB83I9', 'compartment', 'AB'],
    ['prBC83', 'compartment', 'BC'],
    ['prC83I10', 'compartment', 'C'],
    ['prAB83', 'compartment', 'AB'],
    ['prC83', 'compartment', 'C'],
    ['prABi96M', 'corridor', 'ABi'],
    ['prABi96V', 'corridor', 'ABi'],
    ['prDi91', 'corridor', 'Di'],
    ['prDi94', 'corridor', 'Di'],
    ['prBCi91', 'corridor', 'BCi'],
    ['prBCi91V', 'corridor', 'BCi'],
    ['prABi91', 'corridor', 'ABi'],
    ['prCi91', 'corridor', 'Ci'],
    ['prABi84', 'corridor', 'ABi'],
    ['prBCi86', 'corridor', 'BCi'],
    ['prCi86', 'corridor', 'Ci'],
    ['prCi86b', 'corridor', 'Ci'],
    ['prDi86', 'corridor', 'Di'],
    ['wueA', 'corridor', 'Litera A'],
    ['wueB', 'corridor', 'Litera B'],
    ['wueBOlive', 'corridor', 'Litera B'],
    ['wueC', 'corridor', 'Litera C'],
    ['wueCIV', 'corridor', 'Litera C'],
    ['badABBi96', 'corridor', 'ABBi'],
    ['badCCi97', 'corridor', 'CCi'],
    ['badABBi99', 'corridor', 'ABBi'],
    ['badABBi03', 'corridor', 'ABBi'],
    ['badABCCi02', 'corridor', 'ABCCi'],
    ['badCCi99', 'corridor', 'CCi'],
    ['badCCi02', 'corridor', 'CCi'],
    ['wueC72', 'corridor', 'C4'],
    ['wl6u', 'saloon', 'WL6ü'],
    ['sax24', 'saloon', 'A4ü'],
    ['pw4u', 'baggage', 'Pw4ü'],
    ['gwl', 'baggage', 'GwL'],
    ['pwg', 'escort', 'Pwg'],
    ['bay243', 'escort', 'Pwg'],
    ['post4u', 'mail', 'Post4ü'],
    ['pwpostl', 'mail', 'PwPostL'],
    ['xcab', 'service', 'X'],
    ['g12-sachsen', 'G', 'G 12'],
    ['p42m', 'P', 'P 4.2'],
    ['t131', 'T', 'T 13'],
    ['ptl', 'T', 'PtL 2/2'],
  ])('ordnet %s der Untergruppe %s als %s zu', (id, section, title) => {
    expect(cardOf(id)).toMatchObject({ section, title });
  });

  it('zeigt kurze Titel und je Karte eindeutige Bauarten', () => {
    for (const { title, variants } of fleetEntries) {
      expect(title.length, title).toBeLessThanOrEqual(10);
      const labels = variants.map((v) => v.label);
      expect(new Set(labels).size, title).toBe(labels.length);
      expect(labels.every(Boolean), title).toBe(true);
    }
  });

  it('gliedert Landingpage und Katalog auch je Bahnverwaltung gleich', () => {
    for (const railway of [
      null,
      'bayern',
      'sachsen',
      'wuerttemberg',
    ] as const) {
      const catalog = cardsBySection(
        catalogCards(catalogEntries([beerClass, esslingenClass]), railway),
      ).map((s) => [s.title, s.cards.map((c) => c.id)]);
      const fleet = (
        [
          'locomotives',
          'coaches',
          'goods',
          'baggage',
          'mail',
          'service',
        ] as const
      )
        .flatMap((group) => fleetSections(group, railway))
        .map((s) => [s.title, s.entries.map((e) => e.id)]);
      expect(fleet).toEqual(catalog);
      expect(fleet.length).toBeGreaterThan(0);
    }
  });
});

it.each([
  ['Ci bad 92', 'Ci bad 01'],
  ['Ci bad 10', 'Ci bad 01'],
  ['BCi bad 95', 'BCi bad 11'],
  ['Bi bad 98', 'Bi bad 12'],
])('lists %s as a purchasable variant of %s', (model, reference) => {
  const family = fleetEntries.find((e) =>
    e.variants.some((v) => v.model === reference),
  )!;
  expect(family.variants.find((v) => v.model === model)).toMatchObject({
    purchasable: true,
    suppliers: ['baden'],
  });
});

it.each(['ABBi bad 96', 'CCi bad 97'])(
  'offers %s in the Baden landing catalogue',
  (model) => {
    const variant = fleetEntries
      .flatMap((e) => e.variants)
      .find((v) => v.model === model);
    expect(variant).toMatchObject({ purchasable: true, suppliers: ['baden'] });
  },
);
