import { levelState, parked, type TestLevel } from './kit';
import {
  CURVE_ARC,
  CURVE_RUN,
  CURVE_TRACK,
  TRAIN_TRACK,
  TURNED_TRACK,
  VARIANT_TRACK,
  wagonTracks,
} from './kit-wagon-tracks';
import {
  variantWagon,
  wagonLocomotive,
  wagonTypeVariants,
  type Placement,
  type WagonVariant,
} from './kit-wagon-levels';
import type { WagonLocomotive, WagonType } from './kit-wagon-types';
import type { Vehicle } from '../shared/types';

export const TRAIN_CONSIST = 'zugverband';
export const CURVE_CONSIST = 'bogen-zug';
const GAP = 8;
const MARGIN = 30;
const CURVE_END_GAP = 5;
const LOCOMOTIVE_IDS: Record<WagonLocomotive, string> = {
  'T 3': 'lok-01',
  'T 11': 't11-01',
  'P 8': 'p8-01',
};
const STRAIGHT: Placement = { facing: 1, loaded: false };
const TURNED: Placement = { facing: -1, loaded: true };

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

function wagons(
  variants: WagonVariant[],
  prefix: string,
  first: number,
  placement: (i: number) => Placement,
) {
  return variants.map((v, i) =>
    variantWagon(v, `${prefix}-${v.key}`, first + i, placement(i)),
  );
}

function curveWagons(variants: WagonVariant[], first: number) {
  const shown = variants.length < 2 ? [variants[0], variants[0]] : variants;
  return shown.map((v, i) =>
    variantWagon(
      v,
      `bogen-${i + 1}-${v.key}`,
      first + i,
      i % 2 ? TURNED : STRAIGHT,
    ),
  );
}

function vehicleSets(type: WagonType) {
  const variants = wagonTypeVariants(type),
    n = variants.length;
  const loco = type.locomotive;
  return {
    loose: wagons(variants, 'varianten', 0, () => STRAIGHT),
    train: [
      wagonLocomotive(loco, LOCOMOTIVE_IDS[loco], 0),
      ...wagons(variants, 'zug', n, () => STRAIGHT),
    ],
    turned: wagons(variants, 'gegen', 2 * n, () => TURNED),
    curve: [
      wagonLocomotive(loco, 'bogen-lok', 1),
      ...curveWagons(variants, 3 * n),
    ],
  };
}

function looseConsists(wagons: Vehicle[], edgeId: string, status: string) {
  const heads = looseHeads(wagons);
  return wagons.map((v, i) => parked(v.id, [v.id], edgeId, heads[i], status));
}

export function buildWagonLevel(type: WagonType) {
  const { loose, train, turned, curve } = vehicleSets(type);
  const arcLength = Math.max(CURVE_ARC, totalLength(curve) + 2 * CURVE_END_GAP);
  const span = totalLength(loose) + GAP * (loose.length - 1);
  const length = Math.max(span, totalLength(train)) + 2 * MARGIN;
  const ids = (vehicles: Vehicle[]) => vehicles.map((v) => v.id);
  return levelState(
    wagonTracks(length, arcLength),
    [...loose, ...train, ...turned, ...curve],
    [
      ...looseConsists(loose, VARIANT_TRACK, 'Variantenvergleich'),
      parked(
        TRAIN_CONSIST,
        ids(train),
        TRAIN_TRACK,
        MARGIN + totalLength(train),
        'Zugverband',
      ),
      ...looseConsists(turned, TURNED_TRACK, 'Gegenrichtung und Ladung'),
      parked(
        CURVE_CONSIST,
        ids(curve),
        CURVE_TRACK,
        CURVE_RUN + arcLength - CURVE_END_GAP,
        'Bogen',
      ),
    ],
  );
}

export function wagonTypeLevel(type: WagonType): TestLevel {
  return {
    id: `${type.e2e ? 'e2e-' : ''}wagen-${type.key}`,
    title: {
      name: 'Testebene',
      kind: `${type.name} · Varianten, Zug, Ladung, Bogen`,
    },
    build: () => buildWagonLevel(type),
  };
}
