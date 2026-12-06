import { finishedWagon } from '../../simulation/finished-vehicles';
import { costFacts } from '../ledger/format';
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

function gameUse(c: WagonClass) {
  if (c.key === 'pw4u') return 'D-Zug · beschaffbar';
  if (c.key === 'pw4') return 'Beschaffbar · ohne eigenen Gepäckdienst';
  if (['b4u', 'bc4u', 'c4u'].includes(c.key)) return 'Beschaffbar';
  if (c.key === 'ab4u') return 'Schnellzugdienst · beschaffbar';
  if (c.key === 'pwpost')
    return 'Kaufbar · Rangieren und Kuppeln; noch kein eigener Postdienst';
  if (c.key === 'pwg')
    return 'Zugbegleitung · Durchgangs- und Militärsonderzug';
  if (['cc', 'abc4', 'ab4'].includes(c.key)) return 'Personenzug · beschaffbar';
  if (c.group === 'Person')
    return c.model.startsWith('Preußischer Abteilwagen')
      ? 'Personenzug'
      : 'nur im Katalog';
  const work = (c.goods ?? []).map(
    (g) => `${g.commodity} bis ${de(g.amount)} t`,
  );
  return work.length ? work.join(', ') : 'nur im Katalog';
}

function templateFacts(c: WagonClass): Fact[] {
  return [
    ...(c.pattern
      ? [['Baumuster', mark(c.pattern, 'Baumuster', c.assumed)] as Fact]
      : []),
    ...(c.bogieBase
      ? [
          [
            'Drehzapfenabstand',
            mark(`${de(c.bogieBase, 2)} m`, 'Drehzapfenabstand', c.assumed),
          ] as Fact,
        ]
      : []),
    ...(c.axleBase
      ? [
          [
            c.bogieBase ? 'Drehgestellachsstand' : 'Achsstand',
            `${de(c.axleBase, 2)} m`,
          ] as Fact,
        ]
      : []),
  ];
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
    ...templateFacts(c),
    ['Gebaut ab', mark(String(c.since), 'Gebaut ab', assumed)],
    ['Achsen', String(c.axles)],
    [
      'Länge über Puffer',
      mark(`${de(length, 2)} m`, 'Länge über Puffer', assumed),
    ],
    ['Eigengewicht', mark(`${de(weight)} t`, 'Eigengewicht', assumed)],
    cargoFact(c),
    ['Ladung', c.loads.join(', ')],
    ['Waren im Spiel', gameUse(c)],
  ];
  if (cab) rows.push(['Bremserhaus', cab]);
  rows.push(...costFacts(c.model, c.group === 'Person' ? 'coach' : 'wagon'));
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
  return wagonClasses.filter(finishedWagon).map((c) => ({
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
