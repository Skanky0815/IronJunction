import { SHOP_SIGN, SHOP_SIGNS } from './village-shop';
import { INN_SIGN } from './village-inn';
import { SCHOOL_SIGN } from './village-school';
import { ABORT, ABORT_SIGNS, ABORT_SIGN_Z } from './village-outbuildings';
import {
  GOODS_SHED,
  GOODS_SHED_SIGNS,
  GOODS_SHED_SIGN_Z,
} from './village-goods-shed';
import { BAKERY_SIGN } from './village-bakery';
import { WORKER_HOUSE } from './worker-house-layout';
import { ESTATE } from './worker-estate-layout';
import type { WorkerHouseVariant } from './worker-house-layout';

export type VillageSign = {
  text: string;
  x?: number;
  y: number;
  z: number;
  size?: number;
  side?: number;
  fill?: number;
};

function specialSigns(variant: WorkerHouseVariant): VillageSign[] | null {
  if (variant === 'bakery')
    return [
      {
        text: BAKERY_SIGN.text,
        x: BAKERY_SIGN.x,
        y: WORKER_HOUSE.depth / 2 + 0.08,
        z: BAKERY_SIGN.z,
        size: 0.0072,
        fill: 0x6b3a26,
      },
    ];
  if (variant === 'goods-shed')
    return GOODS_SHED_SIGNS.map(({ text, x, side }) => ({
      text,
      x,
      y: side * (GOODS_SHED.depth / 2 + 0.09),
      z: GOODS_SHED_SIGN_Z,
      size: 0.0085,
      side,
    }));
  return null;
}

export function villageSigns(variant: WorkerHouseVariant): VillageSign[] {
  if (variant === 'abort')
    return ABORT_SIGNS.map(({ text, x }) => ({
      text,
      x,
      y: ABORT.depth / 2 + 0.06,
      z: ABORT_SIGN_Z,
      size: 0.0042,
    }));
  const special = specialSigns(variant);
  if (special) return special;
  const sign = villageSign(variant);
  return sign ? [sign] : [];
}

export function villageSign(variant: WorkerHouseVariant): VillageSign | null {
  if (variant === 'grocer' || variant === 'post')
    return {
      text: SHOP_SIGNS[variant],
      y: WORKER_HOUSE.depth / 2 + 0.08,
      z: SHOP_SIGN.z,
    };
  if (variant === 'inn')
    return { text: INN_SIGN.text, y: ESTATE.depth / 2 + 0.1, z: INN_SIGN.z };
  if (variant === 'school')
    return {
      text: SCHOOL_SIGN.text,
      y: SCHOOL_SIGN.y + 0.08,
      z: SCHOOL_SIGN.z,
      size: 0.009,
    };
  return null;
}
