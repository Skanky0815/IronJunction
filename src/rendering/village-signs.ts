import { SHOP_SIGN, SHOP_SIGNS } from './village-shop';
import { INN_SIGN } from './village-inn';
import { SCHOOL_SIGN } from './village-school';
import { ABORT, ABORT_SIGNS, ABORT_SIGN_Z } from './village-outbuildings';
import { WORKER_HOUSE } from './worker-house-layout';
import { ESTATE } from './worker-estate-layout';
import type { WorkerHouseVariant } from './worker-house-layout';

export type VillageSign = {
  text: string;
  x?: number;
  y: number;
  z: number;
  size?: number;
};

export function villageSigns(variant: WorkerHouseVariant): VillageSign[] {
  if (variant === 'abort')
    return ABORT_SIGNS.map(({ text, x }) => ({
      text,
      x,
      y: ABORT.depth / 2 + 0.06,
      z: ABORT_SIGN_Z,
      size: 0.0042,
    }));
  const sign = villageSign(variant);
  return sign ? [sign] : [];
}

export function villageSign(variant: WorkerHouseVariant): VillageSign | null {
  if (variant === 'grocer' || variant === 'bakery' || variant === 'post')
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
      y: ESTATE.depth / 2 + 0.1,
      z: SCHOOL_SIGN.z,
    };
  return null;
}
