import { G80 } from './g80-geometry';
export const G9 = {
  model: 'Preußische G 9',
  length: 16.758,
  radius: 0.63,
  drivers: [1.377, 2.977, 4.327, 5.877],
  shift: (G80.length - 16.758) / 2,
};
export type GoodsVariant = boolean | 'g9' | 'g71';

export const G71 = {
  model: 'Preußische G 7.1',
  length: 16.613,
  tenderDrop: 0.1,
  radius: 0.625,
  drivers: [1.544, 3.144, 4.494, 6.044],
  shift: (G80.length - 16.613) / 2,
};
export function wetGoods(key: GoodsVariant) {
  return key === 'g71' ? G71 : key === 'g9' ? G9 : undefined;
}
export function goodsVariant(model: string): GoodsVariant {
  return model === G71.model
    ? 'g71'
    : model === G9.model
      ? 'g9'
      : model === G80.model;
}
export function driverRadius(x: number, fallback: number) {
  return [G71, G9].find((g) => g.drivers.includes(x))?.radius ?? fallback;
}
