import { MFFE_X } from '../shared/regional-studies';
import { workVariants } from '../shared/work-wagon-variants';
import { flatWagonCab } from './flat-wagon-cab';
import { flatWagonSpec } from './flat-wagon-spec';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { part, sides } from './short-wagon-body';
import type { Railway } from '../shared/railways';
import { ownedPlate, type WagonPlate } from './goods-wagon-plates';
import {
  BRAKEMAN_CONTROL,
  BRAKEMAN_EYE,
  BRAKEMAN_STAND,
} from './brake-cab-interior';

export function workSpec(model: string) {
  if (model === MFFE_X)
    return {
      number: '4920',
      stand: 'platform' as const,
      braked: true,
      shift: -0.375,
      half: 1.725,
      top: 1.68,
      pivot: 1.7,
    };
  const variant = workVariants.find((v) => v.model === model);
  if (!variant) return null;
  const { stand } = variant;
  const braked = stand !== 'plain';
  const shift = braked ? -0.375 : 0;
  const half = 2.76 + shift;
  return {
    number: variant.number,
    stand,
    braked,
    shift,
    half,
    top: 1.68,
    pivot: 1.65,
  };
}
export type WorkSpec = NonNullable<ReturnType<typeof workSpec>>;

export function workPlates(
  spec: WorkSpec,
  number: string,
  administration: Railway = 'preussen',
): WagonPlate[] {
  if (spec.number === '4920') return museumPlate(number, administration);
  return [
    ownedPlate(
      {
        x: spec.shift - 1.22,
        reverseX: spec.shift + 1.22,
        y: 1.47,
        z: 1.57,
        height: administration === 'preussen' ? 0.115 : 0.155,
        mark: administration,
        caption: { district: 'Magdeburg', lines: [number + ' X'], size: 0.075 },
      },
      administration,
    ),
    {
      x: spec.shift - spec.half + 0.29,
      reverseX: spec.shift + spec.half - 0.29,
      y: 1.486,
      z: 1.605,
      height: 0,
      mark: null,
      caption: { district: '', lines: ['10 000 kg', '6 000 kg'], size: 0.063 },
    },
  ];
}

const black = 0x323532;
function platform(start: number) {
  const origin = point(start);
  const spindle = point(0.65, 0, 2.29);
  const deck = part(
    'brake-platform',
    [
      box(0, -1.3, 1.23, 0.75, 2.6, 0.075, black, 'iron'),
      ...platformAccess(),
      ...[1.69, 2.14].map((z) =>
        tube(point(0.66, -1.17, z), point(0.66, 1.17, z), 0.028, black),
      ),
      tube(point(0.65, 0, 0.84), spindle, 0.04, black),
      tube(spindle, point(0.43, 0, 2.29), 0.023, black),
      tube(point(0.43, 0, 2.29), point(0.43, 0, 2.41), 0.028, black),
    ],
    origin,
  );
  return {
    ...deck,
    anchors: {
      [BRAKEMAN_STAND]: point(0.31, 0, 1.305),
      [BRAKEMAN_CONTROL]: point(0.43, 0, 2.35),
      [BRAKEMAN_EYE]: point(0.44, 0, 2.925),
    },
  };
}

export function workStand(spec: WorkSpec) {
  if (spec.stand === 'platform')
    return [platform(spec.number === '4920' ? 1.35 : 2.175)];
  if (spec.stand === 'plain') return [];
  return flatWagonCab({ ...flatWagonSpec('iid5-cab'), length: 7 }).map((p) => ({
    ...p,
    id: p.id.replace('flat:', 'short:'),
    parent: 'short',
  }));
}

function platformAccess() {
  return sides.flatMap((s) => [
    box(0.05, s * 1.3 - 0.16, 0.68, 0.55, 0.32, 0.045, black),
    tube(point(0.32, s * 1.23, 0.7), point(0.32, s * 1.23, 1.3), 0.032, black),
    tube(
      point(0.66, s * 1.17, 1.28),
      point(0.66, s * 1.17, 2.14),
      0.032,
      black,
    ),
  ]);
}

function museumPlate(number: string, administration: Railway): WagonPlate[] {
  return [
    ownedPlate(
      {
        x: -1.041,
        reverseX: 0.291,
        y: 1.48,
        z: 1.54,
        height: 0.13,
        mark: administration,
        caption: { district: '', lines: [number + ' X'], size: 0.078 },
      },
      administration,
    ),
  ];
}
