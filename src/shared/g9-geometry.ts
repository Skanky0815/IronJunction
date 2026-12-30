import { G80 } from './g80-geometry';
export const G9 = {
  model: 'Preußische G 9',
  length: 16.758,
  radius: 0.63,
  drivers: [1.377, 2.977, 4.327, 5.877],
  shift: (G80.length - 16.758) / 2,
};
export type GoodsVariant = boolean | 'g9';
