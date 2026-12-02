import {
  cabVariant,
  wagonClasses,
  type WagonClass,
} from '../../simulation/wagon-classes';
import { de, type CatalogEntry, type Fact } from './catalog-entries';

const cabText = { none: 'ohne', always: 'immer', optional: 'mit oder ohne' };

function mark(value: string, label: string, assumed: string[]) {
  return assumed.includes(label) ? `${value} (Annahme)` : value;
}

const sites = { mine: 'Schotterwerk', saw: 'Sägewerk' };

function gameUse(c: WagonClass) {
  if (c.group === 'Person')
    return c.model.startsWith('Preußischer Abteilwagen')
      ? 'Personenzug'
      : 'nur im Katalog';
  const work = [
    c.load && `${c.load.commodity} laden (${sites[c.load.site]})`,
    c.unload && `${c.unload.commodity} entladen (${sites[c.unload.site]})`,
  ].filter(Boolean);
  return work.length ? work.join(', ') : 'nur im Katalog';
}

function cargoFact(c: WagonClass): Fact {
  if (c.seats) return ['Sitzplätze', mark(c.seats, 'Sitzplätze', c.assumed)];
  return ['Ladegewicht', mark(`${de(c.capacity)} t`, 'Ladegewicht', c.assumed)];
}

function facts(
  c: WagonClass,
  length: number,
  weight: number,
  extra: string[],
  cab = c.cab ? cabText[c.cab] : '',
) {
  const assumed = [...c.assumed, ...extra];
  const rows: Fact[] = [
    ['Gattungszeichen', c.mark],
    ['Gebaut ab', mark(String(c.since), 'Gebaut ab', assumed)],
    ['Achsen', String(c.axles)],
    [
      'Länge über Puffer',
      mark(`${de(length, 2)} m`, 'Länge über Puffer', assumed),
    ],
    ['Eigengewicht', mark(`${de(weight)} t`, 'Eigengewicht', assumed)],
    cargoFact(c),
    ['Ladung', c.loads.join(', ')],
    ['Aufträge im Spiel', gameUse(c)],
  ];
  if (cab) rows.push(['Bremserhaus', cab]);
  return rows;
}

function variants(c: WagonClass) {
  const cab = cabVariant(c);
  if (!cab) return undefined;
  return [
    {
      label: 'ohne Bremserhaus',
      brakeCab: false,
      facts: facts(c, c.length, c.weight, [], 'ohne'),
    },
    {
      label: 'mit Bremserhaus',
      brakeCab: true,
      facts: facts(c, cab.length, cab.weight, cab.assumed, 'mit'),
    },
  ];
}

export function wagonEntries(): CatalogEntry[] {
  return wagonClasses.map((c) => ({
    id: c.key,
    group: c.group,
    title: c.mark,
    subtitle: c.name,
    portrait: {
      model: c.model,
      kind: c.group === 'Person' ? 'coach' : 'wagon',
    },
    facts: facts(c, c.length, c.weight, []),
    variants: variants(c),
    info: c.info,
  }));
}
