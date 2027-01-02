import { mixedGoods } from '../../shared/bay-mixed';
import { privateWagon } from '../../shared/private-wagons';
import { A2_MODEL, a2Number, a2Variant } from '../../shared/a2';
import { shortWagonKeys } from '../../shared/saxon-a6';
import {
  twoAxleCompartments,
  fourAxleCompartments,
} from '../../shared/coach-templates';
import {
  saloons,
  isThreeAxle,
  isSaloon,
} from '../../shared/three-axle-coaches';
import { isSaxCoach } from '../../shared/sax-express';
import { brakeDescription, wagonPresentation } from './wagon-presentation';
import {
  bay310Styles,
  saxonStyle,
  saxonStyles,
} from '../../shared/flat-wagon-variants';
import { wagonGoods } from '../common/wagon-goods';
import { commodityName } from '../../shared/commodity-name';
import { localCars, releasedPlatforms } from '../../shared/bay-local-spec';
import { workVariants, workVariant } from '../../shared/work-wagon-variants';
import { railwayIds, railways, type Railway } from '../../shared/railways';
import { offers } from '../../simulation/procurement';
import { finishedWagon } from '../../simulation/finished-vehicles';
import { costFacts } from '../ledger/format';
import {
  cabVariant,
  wagonClasses,
  type WagonClass,
} from '../../simulation/wagon-classes';
import { de, type CatalogEntry, type Fact } from './catalog-entries';

const byModel = new Map(offers().map((o) => [o.model, o]));
const cabText = { none: 'ohne', always: 'mit', optional: 'mit oder ohne' };

function mark(value: string, label: string, assumed: string[]) {
  return assumed.includes(label) ? `${value} (Annahme)` : value;
}

function gameUse(c: WagonClass) {
  if (c.key === 'elMan' || mixedGoods(c.key)) return freightUse(c);
  if (c.key === 'oldPost') return 'Post oder Expressgut · beschaffbar';
  if (c.key === 'prPPost86') return 'Post · beschaffbar';
  if (c.key === 'wueGep' || c.key === 'prPwi99')
    return 'Expressgut · beschaffbar';
  if (Object.hasOwn(releasedPlatforms, c.key))
    return 'Personenzug · beschaffbar';
  if (Object.hasOwn(localCars, c.key)) return 'Lokalbahn · beschaffbar';
  return expressUse(c);
}
function expressUse(c: WagonClass) {
  if (isSaloon(c.key)) return 'Sonderzug · nicht beschaffbar';
  if (c.key === 'pw4u' || c.key === 'oldABC') return 'D-Zug · beschaffbar';
  if (c.key === 'mffepw3') return 'Personenzug · Reisegepäck';
  if (
    [
      'pw',
      'pw3',
      'pw4',
      'bay06',
      'badPw06',
      'elPp04',
      'sax241a',
      'sax241b',
    ].includes(c.key)
  )
    return 'Beschaffbar · ohne eigenen Gepäckdienst';
  return coachUse(c);
}
function coachUse(c: WagonClass) {
  if (
    [
      'b4u',
      'bc4u',
      'c4u',
      'bay01',
      'bay08',
      'bay11',
      'badAB07',
      'elAbb97',
      'badC07',
    ].includes(c.key) ||
    isThreeAxle(c.key) ||
    isSaxCoach(c.key)
  )
    return 'Beschaffbar';
  return otherCoachUse(c);
}
function otherCoachUse(c: WagonClass) {
  if (c.key === 'wr4u' || c.key === 'wr6u') return 'Speisewagen · beschaffbar';
  if (c.key === 'ciwl1868') return 'Schlafwagen · beschaffbar';
  if (c.key === 'ciwl1180') return 'Postgepäckwagen · beschaffbar';
  if (c.key === 'wl6u') return 'Militärsonderzug · beschaffbar';
  if (c.key === 'ab4u' || c.key === 'ab6u')
    return 'Schnellzugdienst · beschaffbar';
  if (c.key === 'pwg' || c.key === 'bay243')
    return 'Beschaffbar · Zugbegleitung für Übergaben, Durchgangs- und Militärsonderzüge';
  if (
    twoAxleCompartments.includes(c.key) ||
    fourAxleCompartments.includes(c.key)
  )
    return 'Personenzug · beschaffbar';
  if (c.seats) return 'Personenzug';
  return freightUse(c);
}

function freightUse(c: WagonClass) {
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
  const label = typeof use === 'string' ? 'Einsatz' : 'Waren im Spiel';
  return typeof use === 'string'
    ? [label, use]
    : [label, use.map((item) => item.text).join(', '), use];
}

function offerFacts(c: WagonClass): Fact[] {
  const offer = byModel.get(c.model);
  const tank = privateWagon(c.model);
  if (tank?.active)
    return [['Verfügbarkeit', 'Durchgangsgüterzug · Privatwagen']];
  if (isSaloon(c.key)) return [['Verfügbarkeit', 'Nur für Sonderzüge']];
  if (!offer) return [['Verfügbarkeit', 'nur im Katalog']];
  return [
    ...costFacts(c.model, offer.kind),
    ['Erhältlich bei', c.suppliers.map((id) => railways[id]).join(', ')],
  ];
}
function identity(c: WagonClass): Fact[] {
  const rows: Fact[] = [
    [c.shape === 'tank' ? 'Privatwagenzeichen' : 'Gattungszeichen', c.mark],
    ['Bauart', c.name],
    ['Bahnverwaltung', c.suppliers.map((id) => railways[id]).join(', ')],
  ];
  if (c.pattern)
    rows.push(['Baumuster', mark(c.pattern, 'Baumuster', c.assumed)]);
  return rows;
}
function templateFacts(c: WagonClass, cab: string): Fact[] {
  const axleBase =
    cab === 'mit' ? (c.withCab?.axleBase ?? c.axleBase) : c.axleBase;
  return [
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
  if (c.key === 'wr4u' || c.key === 'wr6u')
    return ['Tischplätze', c.key === 'wr4u' ? '40' : '48'];
  if (c.key === 'ciwl1180') return ['Ladung', 'Post und Reisegepäck'];
  if (c.key === 'ciwl1868' || c.key === 'wl6u') return ['Schlafplätze', '20'];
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
  return shortWagonKeys.includes(c.key) ? 'Offenes Bremserhaus' : 'Bremserhaus';
}

function brakeFacts(c: WagonClass, cab: string): Fact[] {
  const tank = privateWagon(c.model);
  if (tank)
    return [
      [
        'Bremse',
        tank.cab
          ? 'Handbremse im Bremserhaus'
          : tank.stand === 'hand'
            ? 'Handbremse auf offener Bühne'
            : 'ungebremst',
      ],
    ];
  if (/^sax(349|447|484)cab$/.test(c.key))
    return [['Bremsstand', 'Offener Bremsersitz']];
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
    ...identity(c),
    yearFact(c, assumed),
    ['Achsen', String(c.axles)],
    ...templateFacts(c, cab),
    [
      'Länge über Puffer',
      mark(`${de(length, 2)} m`, 'Länge über Puffer', assumed),
    ],
    ['Eigengewicht', mark(`${de(weight)} t`, 'Eigengewicht', assumed)],
    speedFact(c, assumed),
    ...brakeFacts(c, cab),
    ...capacityFacts(c),
    ...offerFacts(c),
  ];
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
      label: brakeDescription(other),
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
      label: shortWagonKeys.includes(c.key)
        ? 'mit offenem Bremserhaus'
        : 'mit Bremserhaus',
      portrait: portrait(c),
      brakeCab: true,
      facts: facts(
        c.key === 'g' ? { ...c, suppliers: railwayIds } : c,
        cab.length,
        cab.weight,
        cab.assumed,
        'mit',
      ),
      info: c.info,
    },
  ];
}

function capacityFacts(c: WagonClass): Fact[] {
  const rows: Fact[] = [];
  if (c.seats)
    rows.push([
      'Klassen',
      c.name.match(/(?:[IV]+\.\/?)+ Klasse/)?.[0] ?? c.name,
    ]);
  if (isSaloon(c.key))
    return [['Wagennummer', saloons[c.key].number], gameFact(c)];
  rows.push(cargoFact(c));
  if (c.group === 'Person') rows.push(loadFact(c));
  const tank = privateWagon(c.model);
  if (tank) rows.push(['Historisches Ladegut', tank.cargo]);
  if (c.goods?.length || byModel.get(c.model)) rows.push(gameFact(c));
  return rows;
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
        (!saxonStyle(c.key) || c.key === 'sax15') &&
        c.key !== 'bay310hoch' &&
        !alternatives.has(c.key) &&
        (!workVariant(c.key) || c.key === 'x'),
    )
    .map((c) => ({
      id: c.key,
      group: c.group,
      suppliers: c.suppliers,
      title: wagonPresentation(c).title,
      subtitle: wagonPresentation(c).variant,
      portrait: portrait(c),
      facts: facts(c, c.length, c.weight, []),
      variants: variants(c),
      info: c.info,
    }));
}

export function regionalEntry(
  entry: CatalogEntry,
  railway?: Railway | null,
): CatalogEntry {
  const variant = a2Variant(railway);
  if (!railway || !variant || entry.portrait.model !== A2_MODEL) return entry;
  const base = wagonClasses.find((c) => c.key === 'g')!;
  const c = { ...base, ...variant, suppliers: [railway] };
  const rows = facts(c, c.length, c.weight, [], 'ohne');
  rows.push(['Erste Betriebsnummer', a2Number(railway)!]);
  return {
    ...entry,
    suppliers: c.suppliers,
    facts: rows,
    variants: entry.variants
      ?.filter((v) => !v.brakeCab)
      .map((v) => ({
        ...v,
        facts: rows,
        view: { title: c.mark, variant: 'A2 · ohne Bremserhaus', label: 'A2' },
      })),
  };
}
