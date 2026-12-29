import { locomotiveFamily } from '../../shared/locomotive-families';
import { railways, type Railway } from '../../shared/railways';
import { finishedLocomotive } from '../../simulation/finished-vehicles';
import { costFacts } from '../ledger/format';
import type { Vehicle } from '../../shared/types';
import {
  locomotiveClasses,
  locomotiveGroup,
  type LocomotiveClass,
} from '../../simulation/locomotive-classes';
import { trainCategories } from '../../simulation/train-categories';
import { hauledLoad } from '../../simulation/motion';

export type CatalogGroup = 'S' | 'P' | 'G' | 'T' | 'Güter' | 'Person';

export type CatalogView = { title: string; variant: string; label: string };

export type CatalogEntry = {
  view?: CatalogView;
  suppliers: readonly Railway[];
  id: string;
  group: CatalogGroup;
  title: string;
  subtitle: string;
  portrait: Pick<Vehicle, 'model' | 'kind'>;
  facts: Fact[];
  variants?: {
    view?: CatalogView;
    id: string;
    label: string;
    portrait: CatalogEntry['portrait'];
    facts: Fact[];
    brakeCab?: boolean;
    info: string;
  }[];
  info: string;
  members?: CatalogEntry[];
};

export type Fact = [
  string,
  string,
  { id: string; text: string; limit?: string }[]?,
];

export const de = (value: number, digits = 1) =>
  value.toLocaleString('de-DE', { maximumFractionDigits: digits });

function mark(value: string, label: string, assumed: string[]) {
  return assumed.includes(label) ? `${value} (Annahme)` : value;
}

function services(c: LocomotiveClass) {
  return c.categories.length
    ? c.categories.map((k) => trainCategories[k].name).join(', ')
    : 'nur im Katalog';
}

function identityFacts(c: LocomotiveClass): Fact[] {
  return [
    ['Bauart', c.tender ? 'Schlepptenderlok' : 'Tenderlok'],
    ['Achsfolge', c.axles],
    ['Gebaut ab', `${c.since}${c.afterPeriod ? ' (nach 1920)' : ''}`],
    ['Bahnverwaltung', railways[c.administration]],
    ['Erhältlich bei', c.suppliers.map((id) => railways[id]).join(', ')],
    [
      'Stückzahl ' + railways[c.administration],
      c.built === null ? 'unbekannt' : de(c.built, 0),
    ],
    ['Einsatz', c.use],
    ['Leistungen im Spiel', services(c)],
  ];
}

function tractive(c: LocomotiveClass) {
  if (c.tractiveEffort === null) return 'unbekannt';
  return mark(`${de(c.tractiveEffort, 0)} kN`, 'Anfahrzugkraft', c.assumed);
}

const HAUL_SPEED = 30;
const HAUL_ACCELERATION = 0.05;

function haulFact(c: LocomotiveClass): Fact {
  if (c.tractiveEffort === null) return ['Zuglast im Spiel', 'unbekannt'];
  const load = hauledLoad(
    { ...c, tractiveEffort: c.tractiveEffort },
    HAUL_SPEED / 3.6,
    HAUL_ACCELERATION,
  );
  const tonnes = Math.round(load / 10) * 10;
  return ['Zuglast im Spiel', `etwa ${de(tonnes, 0)} t bei ${HAUL_SPEED} km/h`];
}

function performanceFacts(c: LocomotiveClass): Fact[] {
  const a = c.assumed;
  const mass = `${de(c.weight)} t${c.tender ? ' mit Tender' : ''}`;
  const supply = `${de(c.fuel / 1000)} t Kohle · ${de(c.water / 1000)} m³ Wasser`;
  return [
    ['Länge über Puffer', mark(`${de(c.length, 2)} m`, 'Länge über Puffer', a)],
    ['Dienstmasse', mark(mass, 'Dienstmasse', a)],
    ['Leistung', mark(`${de(c.power, 0)} kW`, 'Leistung', a)],
    ['Anfahrzugkraft', tractive(c)],
    haulFact(c),
    [
      'Höchstgeschwindigkeit',
      mark(`${de(c.maxSpeed, 0)} km/h`, 'Höchstgeschwindigkeit', a),
    ],
    ['Vorräte', mark(supply, 'Vorräte', a)],
  ];
}

function locomotiveFacts(c: LocomotiveClass): Fact[] {
  return [
    ...identityFacts(c),
    ...performanceFacts(c),
    ...costFacts(c.model, 'locomotive'),
  ];
}

export function locomotiveEntries(): CatalogEntry[] {
  return locomotiveClasses.filter(finishedLocomotive).map((c) => ({
    id: c.key,
    group: locomotiveGroup(c),
    suppliers: c.suppliers,
    title: c.short,
    subtitle: locomotiveFamily(c.model) ? c.model : c.name,
    portrait: { model: c.model, kind: 'locomotive' },
    facts: locomotiveFacts(c),
    info: c.info,
  }));
}
