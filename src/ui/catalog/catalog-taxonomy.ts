import { workVariant } from '../../shared/work-wagon-variants';
import { wagonClass, type WagonClass } from '../../simulation/wagon-classes';
import type { CatalogEntry } from './catalog-entries';
import { coachFamily } from './coach-families';

export const CATALOG_DIVISIONS = [
  {
    id: 'locomotives',
    title: 'Lokomotiven',
    sections: [
      { id: 'S', title: 'Schnellzuglokomotiven (S)' },
      { id: 'P', title: 'Personenzuglokomotiven (P)' },
      { id: 'G', title: 'Güterzuglokomotiven (G)' },
      { id: 'T', title: 'Tenderlokomotiven (T)' },
    ],
  },
  {
    id: 'coaches',
    title: 'Reisezugwagen',
    sections: [
      { id: 'compartment', title: 'Abteilwagen' },
      { id: 'corridor', title: 'Durchgangs- und Schnellzugwagen' },
      { id: 'dining', title: 'Speisewagen' },
      { id: 'saloon', title: 'Schlaf- und Gesellschaftswagen' },
    ],
  },
  {
    id: 'goods',
    title: 'Güterwagen',
    sections: [
      { id: 'covered', title: 'Gedeckte Güterwagen' },
      { id: 'open', title: 'Offene Wagen und Selbstentladewagen' },
      { id: 'stake', title: 'Rungen-, Schienen- und Drehschemelwagen' },
      { id: 'special', title: 'Kühl- und Spezialwagen' },
      { id: 'tank', title: 'Kesselwagen' },
    ],
  },
  {
    id: 'baggage',
    title: 'Gepäckwagen',
    sections: [
      { id: 'baggage', title: 'Gepäckwagen für Reisezüge' },
      { id: 'escort', title: 'Zugbegleitwagen für Güterzüge' },
    ],
  },
  {
    id: 'mail',
    title: 'Postwagen',
    sections: [{ id: 'mail', title: 'Postwagen' }],
  },
  {
    id: 'service',
    title: 'Bahndienstwagen',
    sections: [{ id: 'service', title: 'Bahndienstwagen' }],
  },
] as const;

export type CatalogDivision = (typeof CATALOG_DIVISIONS)[number];
export type CatalogDivisionId = CatalogDivision['id'];
export type CatalogSection = CatalogDivision['sections'][number];
export type CatalogSectionId = CatalogSection['id'];

export const CATALOG_SECTIONS: readonly CatalogSection[] =
  CATALOG_DIVISIONS.flatMap(
    (division): readonly CatalogSection[] => division.sections,
  );

const shapeSections: Record<WagonClass['shape'], CatalogSectionId> = {
  compartment: 'compartment',
  corridor: 'corridor',
  mail: 'mail',
  van: 'baggage',
  covered: 'covered',
  open: 'open',
  'high-open': 'open',
  hopper: 'open',
  stake: 'stake',
  flat: 'stake',
  bolster: 'stake',
  slatted: 'special',
  lidded: 'special',
  refrigerated: 'special',
  tank: 'tank',
};

function wagonSection(c: WagonClass): CatalogSectionId {
  if (c.key === 'elDietrich') return 'covered';
  if (workVariant(c.key) || c.key === 'mffe4920') return 'service';
  if (coachFamily(c.key)?.id === 'mail') return 'mail';
  if (coachFamily(c.key)?.id === 'dining') return 'dining';
  if (c.key === 'ciwl1868' || c.key === 'wl6u' || c.key === 'sax24')
    return 'saloon';
  if (c.key === 'fischwagen') return 'special';
  if (c.shape === 'van' && c.group === 'Güter') return 'escort';
  return shapeSections[c.shape];
}

export function catalogSection(entry: CatalogEntry): CatalogSectionId {
  if (entry.portrait.kind === 'locomotive')
    return entry.group as CatalogSectionId;
  return wagonSection(wagonClass(entry.portrait.model)!);
}
