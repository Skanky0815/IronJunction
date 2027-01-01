import { mffeClasses } from './wagon-classes-mffe';
import { baySheetClasses } from './wagon-classes-bay-sheets';
import { mixedWagons } from './wagon-classes-mixed';
import { mixedKeys } from '../shared/bay-mixed';
import { privateClasses } from './private-wagons';
import { privateKeys } from '../shared/private-wagons';
import { a2Regions } from '../shared/a2';
import { summerWagons } from './wagon-classes-summer';
import { saxNStyle } from '../shared/saxon-n';
import { saxA1Style } from '../shared/saxon-a1';
import { saxA7Style } from '../shared/saxon-a7';
import { saxA10Style } from '../shared/saxon-a10';
import { saxA6Style } from '../shared/saxon-a6';
import { saxA8Style } from '../shared/saxon-a8';
import { saxSsmlStyle } from '../shared/ssml-geometry';
import { saxonTankKeys } from '../shared/saxon-tanks';
import { isBadExpress } from '../shared/bad-express';
import { prLocalWagons } from './wagon-classes-pr-local';
import { badenCars } from '../shared/baden-local';
import { badenWagons, badExpressWagons } from './wagon-classes-baden';
import { swabianWagons } from './wagon-classes-swabian';
import { threeAxle, type ThreeAxle } from '../shared/three-axle-coaches';
import { isSaxCoach, saxCoaches } from '../shared/sax-express';
import { bay310Style, saxonStyle } from '../shared/flat-wagon-variants';
import { localCars, swabianModels } from '../shared/bay-local-spec';
import {
  localBaggageWagon,
  localPostWagon,
  localWagons,
  bayWagons,
} from './wagon-classes-bay';
import { bayCars } from '../shared/bay-coach-step';
import { feldClass, beerClass, esslingenClass } from './beer-class';
import { workVariant } from '../shared/work-wagon-variants';
import { railwayIds, type Railway } from '../shared/railways';
import type { Commodity } from '../shared/types';
import { goodsWagons } from './wagon-classes-goods';
import { passengerWagons } from './wagon-classes-passenger';
import { WAGON_SPEEDS } from './wagon-speeds';

export type WagonGroup = 'Güter' | 'Person';

export type WagonShape =
  | 'covered'
  | 'slatted'
  | 'lidded'
  | 'refrigerated'
  | 'open'
  | 'high-open'
  | 'hopper'
  | 'stake'
  | 'flat'
  | 'bolster'
  | 'tank'
  | 'van'
  | 'mail'
  | 'compartment'
  | 'corridor';

export type CargoSpec = {
  commodity: Commodity;
  amount: number;
  duration: number;
};

export type WagonClass = {
  key: string;
  mark: string;
  name: string;
  group: WagonGroup;
  model: string;
  shape: WagonShape;
  since: number;
  pattern?: string;
  axleBase?: number;
  bogieBase?: number;
  axles: number;
  length: number;
  weight: number;
  capacity: number;
  seats?: string;
  loads: string[];
  cab?: 'none' | 'always' | 'optional';
  brakeAlternative?: string;
  liveries?: string[];
  withCab?: {
    axleBase?: number;
    length: number;
    weight: number;
    assumed: string[];
  };
  info: string;
  assumed: string[];
  goods?: CargoSpec[];
  maxSpeed: number;
  suppliers: readonly Railway[];
};
export type WagonDraft = Omit<WagonClass, 'maxSpeed' | 'suppliers'>;

const SPEED_FACT = 'Höchstgeschwindigkeit';

const bavarianFreight = new Set([
  'bay243',
  'nm276',
  ...baySheetClasses.map((c) => c.key),
  ...mixedKeys,
  'gk372',
  ...privateKeys,
  'bay309',
  'bay309cab',
  'bay313',
  'bay313cab',
  'bay339',
  'bay339cab',
  'bay349',
  'bay358',
  'bay351',
  'bay356',
]);

const saxonPassengerKeys = new Set([
  ...summerWagons.map((w) => w.key),
  'sax241a',
  'sax241b',
  'sax3322',
  'saxOne',
  'saxAB97',
  'saxBC97',
  'saxBC',
  'saxAB',
  'saxC13',
  'saxC95',
  'saxBC01',
]);
function withSpeed(c: WagonDraft): WagonClass {
  const maxSpeed = WAGON_SPEEDS[c.key];
  if (!maxSpeed) throw Error(`Keine Höchstgeschwindigkeit für ${c.mark}.`);
  const assumed =
    c.key === 'pr1184' || c.assumed.includes(SPEED_FACT)
      ? c.assumed
      : [...c.assumed, SPEED_FACT];
  return { ...c, maxSpeed, assumed, suppliers: suppliersFor(c) };
}
function saxonFreight(c: WagonDraft) {
  return (
    saxNStyle(c.model) ||
    saxA1Style(c.model) ||
    saxA10Style(c.model) ||
    saxA7Style(c.model) ||
    saxA6Style(c.model) ||
    saxA8Style(c.model) ||
    saxSsmlStyle(c.model) ||
    /^sax(316(?:gm(?:98|00)?)?|322|349|416|447|484)(cab)?$/.test(c.key)
  );
}
function suppliersFor(c: WagonDraft): readonly Railway[] {
  if (c.key.startsWith('mffe')) return ['mecklenburg'];
  if (c.key.startsWith('elgm')) return ['elsass'];
  if (c.key === 'g') return [...railwayIds, ...a2Regions];
  if (saxonFreight(c)) return ['sachsen'];
  if (c.key === 'seg' || c.key === 'segcab') return ['baden'];
  if (isBadExpress(c.key) || Object.hasOwn(badenCars, c.key)) return ['baden'];
  return c.shape === 'mail' ||
    c.key === 'pwpost' ||
    workVariant(c.key) ||
    /^A(?:[1-9]|10|11)$/.test(c.pattern ?? '')
    ? railwayIds
    : c.key === 'bay1270' ||
        c.key === 'pwpostl' ||
        c.key === 'gwl' ||
        bay310Style(c.key) ||
        bavarianFreight.has(c.key) ||
        Object.hasOwn(bayCars, c.key) ||
        Object.hasOwn(localCars, c.key)
      ? ['bayern']
      : isSaxCoach(c.key) ||
          saxonPassengerKeys.has(c.key) ||
          c.key === 'fischwagen' ||
          saxonTankKeys.includes(c.key) ||
          saxonStyle(c.key)
        ? ['sachsen']
        : Object.hasOwn(swabianModels, c.key)
          ? ['wuerttemberg']
          : ['preussen'];
}

const saxData = {
  sax961: {
    since: 1904,
    pattern: 'Görlitz · ABC4ü Sa 03 · lfd. Nr. 34a · elektrische Beleuchtung',
    seats: '4 I. · 12 II. · 32 III. Klasse',
  },
  sax959: {
    since: 1903,
    pattern: 'Görlitz · ABC4ü Sa 03 · lfd. Nr. 34a',
    seats: '4 I. · 12 II. · 32 III. Klasse',
  },
  sax24: { since: 1901, pattern: 'Görlitz · A4ü 1901', seats: '16 I. Klasse' },
  sax1047: {
    since: 1914,
    pattern: 'Görlitz · ABCCü 1914',
    seats: '18 II. · 24 III. Klasse · 4 Schlafplätze',
  },
  sax64: {
    since: 1913,
    pattern: 'Görlitz · ABBü 1913',
    seats: '8 I. · 30 II. Klasse',
  },
  sax1808: {
    since: 1907,
    pattern: 'Sachsen · C4ü Sa 07 · Blatt 132a',
    seats: '72 III. Klasse',
  },
  sax250: {
    since: 1896,
    pattern: 'Sachsen · Vierachser mit Oberlicht',
    seats: '8 I. · 24 II. Klasse',
  },
  sax10: {
    since: 1910,
    pattern: 'Sachsen · um 1910',
    seats: '4 I. · 18 II. · 32 III. Klasse',
  },
  sax09: {
    since: 1909,
    pattern: 'Görlitz · Auftrag 5444',
    seats: '8 I. · 30 II. Klasse',
  },
};
function saxWagon(key: keyof typeof saxData): WagonDraft {
  const car = saxCoaches[key];
  const [mark, name] = car.model.split(' · ');
  return {
    key,
    mark,
    name,
    model: car.model,
    group: 'Person',
    shape: 'corridor',
    ...saxData[key],
    length: car.length,
    weight: car.weight,
    axles: 4,
    bogieBase: 2 * car.pivot,
    axleBase: car.base,
    capacity: 0,
    loads: ['Reisende'],
    info:
      key === 'sax24'
        ? 'Gesellschaftswagen der I. Klasse mit zwei Salons und zwei Abteilen.'
        : `Sächsischer Schnellzugwagen mit ${car.centers.length} Abteilen, Seitengang und geschlossenen Faltenbalgübergängen.`,
    assumed:
      key !== 'sax09' && key !== 'sax10'
        ? [...saxEstimates(false), 'Eigengewicht']
        : saxEstimates(key === 'sax10'),
  };
}
function regionalWagon(key: ThreeAxle): WagonDraft {
  const car = threeAxle[key],
    pr = key === 'pr1184';
  const [mark, name] = car.model.split(' · ');
  return {
    key,
    mark,
    name,
    model: car.model,
    group: 'Person',
    shape: 'corridor',
    since: pr ? 1914 : 1899,
    pattern: pr ? 'Preußen · Ic3' : 'Bayern · Blatt 65',
    length: car.length,
    weight: pr ? 20 : 21,
    axles: 3,
    axleBase: 2 * car.pivot,
    seats: pr ? '16 II. · 26 III. Klasse' : '9 I. · 18 II. Klasse',
    capacity: 0,
    loads: ['Reisende'],
    info: pr
      ? 'Preußischer Nebenbahnwagen mit offener Bühne und geschlossenem Einstieg.'
      : 'Bayerischer Durchgangswagen mit Seitengang und Tonnendach.',
    assumed: ['Eigengewicht'],
  };
}
const threeAxleAssumptions = [
  'Länge über Puffer',
  'Achsstand',
  'Sitzplätze',
  'Eigengewicht',
];
function saxThreeAxle(key: 'sax503' | 'sax122'): WagonDraft {
  const car = saxCoaches[key],
    paired = key === 'sax122';
  return {
    key,
    mark: 'ABBü',
    name: car.model.split(' · ')[1],
    model: car.model,
    group: 'Person',
    shape: 'corridor',
    since: paired ? 1894 : 1893,
    pattern: paired
      ? 'Görlitz · AB3ü 1894'
      : 'Sachsen · Dreiachser mit Oberlicht',
    length: car.length,
    weight: car.weight,
    axles: 3,
    axleBase: 2 * car.pivot,
    seats: '8 I. · 12 II. Klasse',
    capacity: 0,
    loads: ['Reisende'],
    info: 'Kurzer sächsischer Durchgangswagen mit vier Abteilen, Oberlicht und drei festen Radsätzen.',
    assumed: [...threeAxleAssumptions, ...(paired ? [] : ['Gebaut ab'])],
  };
}
export const wagonClasses: WagonClass[] = [
  ...goodsWagons,
  ...privateClasses,
  ...passengerWagons,
  ...bayWagons,
  saxWagon('sax09'),
  saxWagon('sax250'),
  saxWagon('sax1808'),
  saxWagon('sax64'),
  saxWagon('sax1047'),
  saxWagon('sax24'),
  saxWagon('sax959'),
  saxWagon('sax961'),
  saxWagon('sax10'),
  saxThreeAxle('sax503'),
  saxThreeAxle('sax122'),
  regionalWagon('pr1184'),
  regionalWagon('bay1270'),
  ...localWagons,
  ...swabianWagons,
  ...prLocalWagons,
  ...badenWagons,
  ...summerWagons,
  ...mffeClasses,
  ...baySheetClasses,
  ...mixedWagons,
  ...badExpressWagons,
  localBaggageWagon,
  localPostWagon,
]
  .map(withSpeed)
  .concat(feldClass);

export const cargoWagonClasses = [
  ...wagonClasses,
  beerClass,
  esslingenClass,
].filter((c) => c.goods?.length);

export function wagonClass(model: string) {
  if (model === esslingenClass.model) return esslingenClass;
  if (model === beerClass.model) return beerClass;
  return wagonClasses.find((c) => c.model === model) ?? null;
}

export function cargoSpec(model: string, commodity: Commodity) {
  return (
    wagonClass(model)?.goods?.find((g) => g.commodity === commodity) ?? null
  );
}
const CAB_LENGTH = 0.7;
const CAB_WEIGHT = 0.8;

export function cabVariant(c: WagonClass) {
  if (c.cab !== 'optional') return null;
  return (
    c.withCab ?? {
      length: Math.round((c.length + CAB_LENGTH) * 100) / 100,
      weight: Math.round((c.weight + CAB_WEIGHT) * 10) / 10,
      assumed: ['Länge über Puffer', 'Eigengewicht'],
    }
  );
}
export function wagonSpec(model: string, brakeCab: boolean) {
  const c = wagonClass(model);
  if (!c) throw Error(`Unbekannte Wagenbauart ${model}.`);
  const cab = brakeCab ? cabVariant(c) : null;
  if (brakeCab && !cab && c.cab !== 'always')
    throw Error(`${c.mark} hat keine Variante mit Bremserhaus.`);
  return {
    length: cab?.length ?? c.length,
    weight: cab?.weight ?? c.weight,
    brakeCab: brakeCab || c.cab === 'always',
  };
}

function saxEstimates(mixed: boolean) {
  return [
    'Länge über Puffer',
    'Drehzapfenabstand',
    'Achsstand',
    'Sitzplätze',
    ...(mixed ? ['Eigengewicht', 'Gebaut ab'] : []),
  ];
}
