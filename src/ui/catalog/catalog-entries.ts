import type { Vehicle } from '../../shared/types';
import {
  locomotiveClasses,
  locomotiveGroup,
  type LocomotiveClass,
} from '../../simulation/locomotive-classes';
import { trainCategories } from '../../simulation/train-categories';

export type CatalogGroup = 'G' | 'P' | 'T' | 'Güter' | 'Person';

export type CatalogEntry = {
  id: string;
  group: CatalogGroup;
  title: string;
  subtitle: string;
  portrait: Pick<Vehicle, 'model' | 'kind'>;
  facts: Fact[];
  variants?: { label: string; facts: Fact[] }[];
  info: string;
};

export type Fact = [string, string];

export const de = (value: number, digits = 1) =>
  value.toLocaleString('de-DE', { maximumFractionDigits: digits });

function locomotiveFacts(c: LocomotiveClass): [string, string][] {
  return [
    ['Bauart', c.tender ? 'Schlepptenderlok' : 'Tenderlok'],
    ['Achsfolge', c.axles],
    ['Gebaut ab', String(c.since)],
    ['Länge über Puffer', `${de(c.length, 2)} m`],
    ['Dienstmasse', `${de(c.weight)} t${c.tender ? ' mit Tender' : ''}`],
    ['Leistung', `${de(c.power, 0)} kW`],
    ['Anfahrzugkraft', `${de(c.tractiveEffort, 0)} kN`],
    ['Höchstgeschwindigkeit', `${de(c.maxSpeed, 0)} km/h`],
    [
      'Vorräte',
      `${de(c.fuel / 1000)} t Kohle · ${de(c.water / 1000)} m³ Wasser`,
    ],
    ['Leistungen', c.categories.map((k) => trainCategories[k].name).join(', ')],
  ];
}

export function locomotiveEntries(): CatalogEntry[] {
  return locomotiveClasses.map((c) => ({
    id: c.key,
    group: locomotiveGroup(c),
    title: c.short,
    subtitle: c.name,
    portrait: { model: c.model, kind: 'locomotive' },
    facts: locomotiveFacts(c),
    info: c.info,
  }));
}
