import type { Commodity } from '../../shared/types';

export type Need = 'Lebensmittel' | 'Brennstoff' | 'Baustoffe' | 'Konsumgüter';
export type GoodsId = Commodity | Need;

export const NEEDS: Record<Need, { icon: Commodity; goods: Commodity[] }> = {
  Lebensmittel: {
    icon: 'Mehl',
    goods: [
      'Kartoffeln',
      'Mehl',
      'Fleisch',
      'Trinkmilch',
      'Käse',
      'Seefisch',
      'Konserven',
      'Zucker',
      'Salz',
      'Bier',
    ],
  },
  Brennstoff: { icon: 'Kohle', goods: ['Kohle', 'Petroleum'] },
  Baustoffe: {
    icon: 'Ziegel',
    goods: [
      'Ziegel',
      'Dachpfannen',
      'Gebrannter Kalk',
      'Schnittholz',
      'Schotter',
      'Teer',
    ],
  },
  Konsumgüter: { icon: 'Stückgut', goods: ['Stückgut', 'Expressgut'] },
};
export const NEED_IDS = Object.keys(NEEDS) as Need[];

export function isNeed(id: string): id is Need {
  return Object.hasOwn(NEEDS, id);
}

export function accepts(input: string, offer: string) {
  if (!isNeed(input)) return input === offer;
  return NEEDS[input].goods.some((g) => g === offer);
}

export function iconOf(id: GoodsId): Commodity {
  return isNeed(id) ? NEEDS[id].icon : id;
}

export function goodsOf(port: { id: string; commodity: Commodity }) {
  return isNeed(port.id) ? NEEDS[port.id].goods : [port.commodity];
}
