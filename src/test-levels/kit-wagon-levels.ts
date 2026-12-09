import { wagonClasses, type WagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import {
  standardVariant,
  wagonVariantOptions,
} from '../simulation/vehicle-variants';
import { serviceLines, serviceLocomotive } from '../simulation/train-services';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from './kit';
import type { WagonLocomotive, WagonType } from './kit-wagon-types';
import type { Vehicle } from '../shared/types';

export const VARIANT_TRACK = 'varianten';
export const TRAIN_TRACK = 'zugverband';
export const TRAIN_CONSIST = 'zugverband';
const TRACK_SPACING = 6;
const GAP = 8;
const MARGIN = 30;

export type WagonVariant = { wagonClass: WagonClass; brakeCab: boolean };

export function wagonTypeVariants(type: WagonType): WagonVariant[] {
  return type.classes.flatMap((key) => {
    const wagonClass = wagonClasses.find((c) => c.key === key);
    if (!wagonClass) throw Error(`Unbekannte Wagenbauart ${key}.`);
    return wagonVariantOptions(wagonClass).brakeCab.map((brakeCab) => ({
      wagonClass,
      brakeCab,
    }));
  });
}

function variantId(variant: WagonVariant, type: WagonType) {
  const key = variant.wagonClass.key;
  const options = wagonVariantOptions(variant.wagonClass).brakeCab;
  if (options.length < 2) return `${type.key}-${key}`;
  return `${type.key}-${key}-${variant.brakeCab ? 'bremserhaus' : 'ohne'}`;
}

function variantWagon(variant: WagonVariant, id: string, index: number) {
  const v = wagonVehicle(
    variant.wagonClass,
    {
      id,
      number: `${variant.wagonClass.mark} ${90101 + index}`,
      owner: 'Testebene',
    },
    { ...standardVariant, brakeCab: variant.brakeCab },
  );
  v.facing = 1;
  return v;
}

function locomotive(kind: WagonLocomotive): Vehicle {
  const fleet = falkenriedFleet();
  if (kind === 'T 11') return serviceLocomotive(fleet, serviceLines.passenger);
  if (kind === 'P 8') return serviceLocomotive(fleet, serviceLines.express);
  return { ...fleet['lok-01'], facing: 1 };
}

function twoTracks(length: number) {
  const ends = (y: number) => [
    { x: 0, y },
    { x: length, y },
  ];
  const [w1, e1] = ends(0),
    [w2, e2] = ends(TRACK_SPACING);
  return levelNetwork({ w1, e1, w2, e2 }, [
    {
      id: VARIANT_TRACK,
      name: 'Gleis 1 · Variantenvergleich',
      from: 'w1',
      to: 'e1',
      segments: straight(w1, e1),
    },
    {
      id: TRAIN_TRACK,
      name: 'Gleis 2 · Zugverband',
      from: 'w2',
      to: 'e2',
      segments: straight(w2, e2),
    },
  ]);
}

const totalLength = (vehicles: Vehicle[]) =>
  vehicles.reduce((sum, v) => sum + v.length, 0);

function looseHeads(wagons: Vehicle[]) {
  let end = MARGIN;
  return wagons.map((v) => {
    end += v.length;
    const head = end;
    end += GAP;
    return head;
  });
}

function buildWagonLevel(type: WagonType) {
  const variants = wagonTypeVariants(type);
  const loose = variants.map((v, i) => variantWagon(v, variantId(v, type), i));
  const train = [
    locomotive(type.locomotive),
    ...variants.map((v, i) =>
      variantWagon(v, `zug-${variantId(v, type)}`, variants.length + i),
    ),
  ];
  const span = totalLength(loose) + GAP * (loose.length - 1);
  const length = Math.max(span, totalLength(train)) + 2 * MARGIN;
  const heads = looseHeads(loose);
  return levelState(
    twoTracks(length),
    [...loose, ...train],
    [
      ...loose.map((v, i) =>
        parked(v.id, [v.id], VARIANT_TRACK, heads[i], 'Variantenvergleich'),
      ),
      parked(
        TRAIN_CONSIST,
        train.map((v) => v.id),
        TRAIN_TRACK,
        MARGIN + totalLength(train),
        'Zugverband',
      ),
    ],
  );
}

export function wagonTypeLevel(type: WagonType): TestLevel {
  return {
    id: `${type.e2e ? 'e2e-' : ''}wagen-${type.key}`,
    title: {
      name: 'Testebene',
      kind: `${type.name} · Varianten und Zugverband`,
    },
    build: () => buildWagonLevel(type),
  };
}
