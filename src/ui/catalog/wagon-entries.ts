import {
  bay310Styles,
  saxonStyle,
  saxonStyles,
} from '../../shared/flat-wagon-variants';
import { wagonGoods } from '../common/wagon-goods';
import { commodityName } from '../../shared/commodity-name';
import { localCars } from '../../shared/bay-local-spec';
import { workVariants, workVariant } from '../../shared/work-wagon-variants';
import { railways } from '../../shared/railways';
import { offerFor } from '../../simulation/procurement';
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
  if (Object.hasOwn(localCars, c.key)) return 'Lokalbahn · beschaffbar';
  if (c.key === 'pw4u') return 'D-Zug · beschaffbar';
  if (c.key === 'pw4' || c.key === 'bay06')
    return 'Beschaffbar · ohne eigenen Gepäckdienst';
  if (['b4u', 'bc4u', 'c4u', 'bay01', 'bay08', 'bay11'].includes(c.key))
    return 'Beschaffbar';
  if (c.key === 'ab4u') return 'Schnellzugdienst · beschaffbar';
  if (c.key === 'pwg' || c.key === 'bay243')
    return 'Beschaffbar · Zugbegleitung für Übergaben, Durchgangs- und Militärsonderzüge';
  if (['cc', 'abc4', 'ab4'].includes(c.key)) return 'Personenzug · beschaffbar';
  if (c.group === 'Person' && !c.goods?.length)
    return c.model.startsWith('Preußischer Abteilwagen')
      ? 'Personenzug'
      : 'nur im Katalog';
  const work = wagonGoods(c.model).map((g) => ({
    id: g.commodity,
    limit: `bis ${de(g.amount)} t`,
    text: `${commodityName(g.commodity)} bis ${de(g.amount)} t`,
  }));
  return work.length ? work : 'nur im Katalog';
}

function loadFact(c: WagonClass): Fact {
  const loads = c.loads.map((id) => ({ id, text: commodityName(id) }));
  return ['Ladung', loads.map((item) => item.text).join(', '), loads];
}

function gameFact(c: WagonClass): Fact {
  const use = gameUse(c);
  const label =
    c.group === 'Güter' && typeof use === 'string'
      ? 'Einsatz'
      : 'Waren im Spiel';
  return typeof use === 'string'
    ? [label, use]
    : [label, use.map((item) => item.text).join(', '), use];
}

function supplierFacts(c: WagonClass): Fact[] {
  if (!offerFor(c.model)) return [];
  return [['Erhältlich bei', c.suppliers.map((id) => railways[id]).join(', ')]];
}
function templateFacts(c: WagonClass, cab: string): Fact[] {
  const axleBase =
    cab === 'mit' ? (c.withCab?.axleBase ?? c.axleBase) : c.axleBase;
  return [
    ...supplierFacts(c),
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
    ...(axleBase
      ? [
          [
            c.bogieBase ? 'Drehgestellachsstand' : 'Achsstand',
            mark(`${de(axleBase, 2)} m`, 'Achsstand', c.assumed),
          ] as Fact,
        ]
      : []),
  ];
}
function cargoFact(c: WagonClass): Fact {
  if (c.seats) return ['Sitzplätze', mark(c.seats, 'Sitzplätze', c.assumed)];
  return ['Ladegewicht', mark(`${de(c.capacity)} t`, 'Ladegewicht', c.assumed)];
}

function yearFact(c: WagonClass, assumed: string[]): Fact {
  return c.key === 'fischwagen' || !!saxonStyle(c.key)
    ? ['Zeitgenössisch belegt', String(c.since)]
    : ['Gebaut ab', mark(String(c.since), 'Gebaut ab', assumed)];
}

function speedFact(c: WagonClass, assumed: string[]): Fact {
  const label = 'Höchstgeschwindigkeit';
  return [label, mark(`${de(c.maxSpeed, 0)} km/h`, label, assumed)];
}

function brakeLabel(c: WagonClass) {
  return c.key === 'omku' || c.key === 'kr'
    ? 'Offenes Bremserhaus'
    : 'Bremserhaus';
}

function brakeFacts(c: WagonClass, cab: string): Fact[] {
  const work = workVariant(c.key);
  if (work)
    return [['Bremsstand', work.stand === 'plain' ? 'ohne' : work.name]];
  return cab ? [[brakeLabel(c), cab]] : [];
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
    [c.key === 'kessel' ? 'Privatwagenzeichen' : 'Gattungszeichen', c.mark],
    ...templateFacts(c, cab),
    yearFact(c, assumed),
    ['Achsen', String(c.axles)],
    [
      'Länge über Puffer',
      mark(`${de(length, 2)} m`, 'Länge über Puffer', assumed),
    ],
    ['Eigengewicht', mark(`${de(weight)} t`, 'Eigengewicht', assumed)],
    cargoFact(c),
    speedFact(c, assumed),
    ...(c.group === 'Person' ? [loadFact(c)] : []),
    gameFact(c),
    ...brakeFacts(c, cab),
  ];
  if (c.key !== 'kessel')
    rows.push(...costFacts(c.model, c.group === 'Person' ? 'coach' : 'wagon'));
  return rows;
}

function familyStyles(key: string) {
  if (key === 'x') return workVariants;
  if (key === 'bay310') return bay310Styles;
  if (key === 'sax15') return saxonStyles;
  return null;
}
function variants(c: WagonClass) {
  const styles = familyStyles(c.key);
  if (styles)
    return styles.map(({ key, name }) => {
      const other = wagonClasses.find((w) => w.key === key)!;
      return {
        id: key,
        label: name,
        portrait: portrait(other),
        brakeCab: other.cab === 'always',
        facts: facts(other, other.length, other.weight, []),
        info: other.info,
      };
    });
  const alternative = wagonClasses.find(
    (other) => other.key === c.brakeAlternative && finishedWagon(other),
  );
  if (alternative)
    return [c, alternative].map((other) => ({
      id: other.key,
      label: other.cab === 'always' ? 'mit Bremserhaus' : 'ohne Bremserhaus',
      portrait: portrait(other),
      brakeCab: other.cab === 'always',
      facts: facts(other, other.length, other.weight, []),
      info: other.info,
    }));
  return optionalVariants(c);
}

function portrait(c: WagonClass): CatalogEntry['portrait'] {
  return { model: c.model, kind: c.group === 'Person' ? 'coach' : 'wagon' };
}

function optionalVariants(c: WagonClass) {
  const cab = cabVariant(c);
  if (!cab) return undefined;
  return [
    {
      id: `${c.key}-plain`,
      label: 'ohne Bremserhaus',
      portrait: portrait(c),
      brakeCab: false,
      facts: facts(c, c.length, c.weight, [], 'ohne'),
      info: c.info,
    },
    {
      id: `${c.key}-cab`,
      label:
        c.key === 'omku' || c.key === 'kr'
          ? 'mit offenem Bremserhaus'
          : 'mit Bremserhaus',
      portrait: portrait(c),
      brakeCab: true,
      facts: facts(c, cab.length, cab.weight, cab.assumed, 'mit'),
      info: c.info,
    },
  ];
}

function title(c: WagonClass) {
  if (c.key === 'bierwagen' || c.key === 'esslingen') return c.model;
  if (c.key === 'bay243') return 'Pg · Pwg Bay 06 · Blatt 243.1';
  if (c.key === 'bay339') return 'Hrz · Bayern · Blatt 339';
  if (c.key === 'bay309') return 'O · Bayern · Blatt 309';
  if (c.key === 'bay313') return 'O · Bayern · Blatt 313 I';
  if (c.key === 'bay310') return 'O / Oc · Bayern · Blatt 310';
  if (c.key === 'smlru') return 'Sml (Ru) · A4';
  if (c.key === 'bay351') return 'SmlRu · Bayern · Blatt 351';
  if (c.key === 'bay356') return 'Sml · Bayern · Blatt 356';
  if (c.key === 'bay349') return 'R · Bayern · Blatt 349';
  if (c.key === 'bay358') return 'Sml · Bayern · Blatt 358 I';
  if (c.key === 'sax15') return 'Sml · Sachsen';
  if (c.key === 'smlpr') return 'Sml · II d 5';
  if (c.key === 'sml') return 'Sml · A11';
  if (c.key === 'iic13') return 'G · II c 13';
  if (c.key === 'pfw') return 'Gnfwl · Pferdewagen';
  return c.mark;
}

export function wagonEntries(showcase: WagonClass[] = []): CatalogEntry[] {
  const finished = [
    ...wagonClasses.filter(finishedWagon),
    ...showcase.filter(
      (c) => !wagonClasses.some((w) => w.key === c.key && finishedWagon(w)),
    ),
  ];
  const alternatives = new Set(finished.map((c) => c.brakeAlternative));
  return finished
    .filter(
      (c) =>
        c.key !== 'sax15grau' &&
        c.key !== 'bay310hoch' &&
        !alternatives.has(c.key) &&
        (!workVariant(c.key) || c.key === 'x'),
    )
    .map((c) => ({
      id: c.key,
      group: c.group,
      suppliers: c.suppliers,
      title: title(c),
      subtitle: subtitle(c, showcase),
      portrait: portrait(c),
      facts: facts(c, c.length, c.weight, []),
      variants: variants(c),
      info: c.info,
    }));
}

function subtitle(c: WagonClass, showcase: WagonClass[]) {
  if (c.key === 'bay310') return 'Offener Güterwagen · Blatt 310';
  if (c.key === 'sax15') return 'Sächsischer Rungenwagen · 15 t';
  return showcase.some((w) => w.key === c.key) ? c.info : c.name;
}
