import { G80 } from './g80-geometry';
export const G9 = {
  model: 'Preußische G 9',
  length: 16.758,
  radius: 0.63,
  drivers: [1.377, 2.977, 4.327, 5.877],
  shift: (G80.length - 16.758) / 2,
};
export type GoodsVariant =
  boolean | 'g9' | 'g71' | 'g72' | 'g73' | 'g82' | 'g83';

export const G71 = {
  model: 'Preußische G 7.1',
  length: 16.613,
  tenderDrop: 0.1,
  radius: 0.625,
  drivers: [1.544, 3.144, 4.494, 6.044],
  shift: (G80.length - 16.613) / 2,
};
export const G72 = {
  ...G71,
  model: 'Preußische G 7.2',
  length: 16.62,
  waterLift: 0.39,
  waterShift: -0.14,
  tank: { back: -6.79, front: -2.64, divider: -5.69 },
  shift: (G80.length - 16.62) / 2,
  drivers: [...G71.drivers],
};
const bodyDrop = 0.15;
export const G73 = {
  bodyDrop,
  ...G72,
  model: 'Preußische G 7.3',
  length: 16.318,
  shift: (G80.length - 16.318) / 2,
  pilot: 7.79,
  setback: 0.31,
  sand: 5.07,
  stack: 7.16,
  stackZ: 4.37 - bodyDrop,
  pilotRadius: 0.5,
};
export const G82 = {
  model: 'Preußische G 8.2',
  length: 16.995,
  shift: (G80.length - 16.995) / 2,
  radius: 0.7,
  drivers: [1.57, 3.07, 4.57, 6.07],
  pilot: 7.525,
  tenderAxles: [-7.645, -6.18, -3.64],
  sand: [2.34, 5.46],
  sandLift: 0.41,
  gearShift: -1.045,
  endShift: (18.29 - 16.995) / 2,
  tenderLength: 6.515,
};
export const G83 = {
  ...G82,
  model: 'Preußische G 8.3',
  length: 16.975,
  tenderLift: 0.24,
  drivers: [...G82.drivers],
  shift: (G80.length - 16.975) / 2,
  endShift: (18.29 - 16.975) / 2,
};
export const isG7 = (key: GoodsVariant) =>
  key === 'g71' || key === 'g72' || key === 'g73';
export function wetGoods(key: GoodsVariant) {
  if (key === 'g72') return G72;
  if (key === 'g83') return G83;
  if (key === 'g82') return G82;
  if (key === 'g73') return G73;
  return key === 'g71' ? G71 : key === 'g9' ? G9 : undefined;
}
export function goodsVariant(model: string): GoodsVariant {
  if (model === G72.model) return 'g72';
  if (model === G83.model) return 'g83';
  if (model === G82.model) return 'g82';
  if (model === G73.model) return 'g73';
  return model === G71.model
    ? 'g71'
    : model === G9.model
      ? 'g9'
      : model === G80.model;
}
export function driverAngle(axles: number[], side: number, angle: number) {
  return axles === G83.drivers && side < 0 ? angle + Math.PI / 6 : angle;
}
export function driverRadius(x: number, fallback: number) {
  return [G71, G9, G82].find((g) => g.drivers.includes(x))?.radius ?? fallback;
}
