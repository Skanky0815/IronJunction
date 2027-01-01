import { a2Number, a2Variant } from '../shared/a2';
import type { Railway } from '../shared/railways';
import { goodsPlates, ownedPlate } from './goods-wagon-plates';

export function g10Plate(
  cab: boolean,
  administration?: Railway,
  number?: string,
) {
  const plate = ownedPlate(goodsPlates.g10(cab), administration);
  const variant = a2Variant(administration);
  if (!variant || cab) return plate;
  const serial =
    number?.match(/\d[\d ]*$/)?.[0] ??
    a2Number(administration)!.slice(variant.mark.length + 1);
  return {
    ...plate,
    reverseX: plate.x,
    height: 0.29,
    caption: { district: '', lines: [serial, variant.mark], size: 0.14 },
  };
}
