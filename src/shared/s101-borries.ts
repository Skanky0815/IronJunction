import { S101 } from './s3-geometry';
export const borriesNumber = 'S 10.1 · 1105';
export const borries = {
  ...S101,
  drive: 2,
  cylinder: { ...S101.cylinder, x: (S101.leading[0] + S101.leading[1]) / 2 },
};
