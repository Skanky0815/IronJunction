import type { Commodity } from '../shared/types';
import { goodsWagons } from './wagon-classes-goods';
import { passengerWagons } from './wagon-classes-passenger';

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
  withCab?: { length: number; weight: number; assumed: string[] };
  info: string;
  assumed: string[];
  goods?: CargoSpec[];
  maxSpeed?: number;
};

export const wagonClasses: WagonClass[] = [...goodsWagons, ...passengerWagons];

export function wagonClass(model: string) {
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
