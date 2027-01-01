import { bayCovered } from './bay-covered';
import type { Railway } from './railways';
import type { Purchase } from './types';

export const A2_MODEL = 'G · Gedeckter Verbandswagen';
export const a2Regions = ['mecklenburg', 'oldenburg'] as const;
export type A2Region = (typeof a2Regions)[number];

const variants = {
  mecklenburg: { mark: 'G', first: 8216, weight: 9.4, maxSpeed: 60 },
  oldenburg: { mark: 'Gm', first: 12514, weight: 9.3, maxSpeed: 65 },
};

export function a2Variant(administration?: Railway | null) {
  if (administration === 'oldenburg' || administration === 'mecklenburg')
    return variants[administration];
}

export function a2Number(administration?: Railway, serial = 1) {
  const variant = a2Variant(administration);
  if (!variant) return;
  const digits = String(variant.first + serial - 1);
  return variant.mark + ' ' + digits.slice(0, -3) + ' ' + digits.slice(-3);
}

export function a2Identity(administration: A2Region) {
  return { administration, number: a2Number(administration)! };
}

export function numberedOrder(p: Purchase, purchases: readonly Purchase[]) {
  if (
    !bayCovered(p.model) &&
    (p.model !== A2_MODEL || !a2Variant(p.administration))
  )
    return p;
  const prior = purchases.filter(
    (other) =>
      other?.model === p.model &&
      other.administration === p.administration &&
      other.serial < p.serial,
  );
  return { ...p, serial: prior.length + 1 };
}
