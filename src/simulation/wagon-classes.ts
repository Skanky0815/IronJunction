import { bay310Style, saxonStyle } from '../shared/flat-wagon-variants';
import { localCars } from '../shared/bay-local-spec';
import {
  localBaggageWagon,
  localPostWagon,
  localWagons,
  bayWagons,
} from './wagon-classes-bay';
import { bayCars } from '../shared/bay-coach-step';
import { beerClass, esslingenClass } from './beer-class';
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

function withSpeed(c: WagonDraft): WagonClass {
  const maxSpeed = WAGON_SPEEDS[c.key];
  if (!maxSpeed) throw Error(`Keine Höchstgeschwindigkeit für ${c.mark}.`);
  const assumed = c.assumed.includes(SPEED_FACT)
    ? c.assumed
    : [...c.assumed, SPEED_FACT];
  const suppliers: readonly Railway[] =
    c.shape === 'mail' ||
    c.key === 'pwpost' ||
    workVariant(c.key) ||
    /^A(?:[1-9]|10|11)$/.test(c.pattern ?? '')
      ? railwayIds
      : c.key === 'pwpostl' ||
          c.key === 'gwl' ||
          bay310Style(c.key) ||
          bavarianFreight.has(c.key) ||
          Object.hasOwn(bayCars, c.key) ||
          Object.hasOwn(localCars, c.key)
        ? ['bayern']
        : c.key === 'fischwagen' || saxonStyle(c.key)
          ? ['sachsen']
          : ['preussen'];
  return { ...c, maxSpeed, assumed, suppliers };
}

export const wagonClasses: WagonClass[] = [
  ...goodsWagons,
  ...passengerWagons,
  ...bayWagons,
  ...localWagons,
  localBaggageWagon,
  localPostWagon,
].map(withSpeed);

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
