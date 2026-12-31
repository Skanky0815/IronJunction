import { isT13, t13Layouts } from '../shared/t13-layout';
import { T15_DROP, t9Models, T7_LOWER } from '../shared/t11-geometry';
import { T11 } from './t11-spec';
const baseLayouts = {
  t41: {
    model: 'Preußische T 4.1',
    number: 'T 4.1 · 6411',
    length: 9.84,
    axles: [-2.11, 0.21],
    radius: 0.79,
    leadingAxle: 2.08,
    runnerRadius: 0.565,
    chimney: 3.19,
    height: 3.95,
    boilerZ: 1.97,
    stroke: 0.6,
    driveIndex: 1,
  },
  t2: {
    model: 'Preußische T 2',
    number: 'T 2 · 1504',
    length: 8.089,
    axles: [-0.8, 1.65],
    radius: 0.55,
    chimney: 2.83,
    height: 4.02,
    boilerZ: 1.83,
    stroke: 0.55,
    driveIndex: 0,
  },
  t1: {
    model: 'Preußische T 1',
    number: 'T 1 · 810',
    length: 7.18,
    axles: [-1.05, 1.4],
    radius: 0.54,
    chimney: 2.33,
    height: 3.58,
    boilerZ: 1.75,
    stroke: 0.55,
    driveIndex: 0,
  },
  t0: {
    model: 'Preußische T 0',
    number: 'T 0 · 6001',
    length: 6.4,
    axles: [-1.71],
    leadingAxle: 1.75,
    radius: 0.575,
    runnerRadius: 0.575,
    chimney: 1.63,
    height: 3.88,
    boilerZ: 1.884,
    stroke: 0.42,
    driveIndex: 0,
  },
  t20: {
    model: 'Preußische T 20',
    number: 'T 20 · 77 002',
    length: 15.1,
    axles: [-3.3, -1.65, 0, 1.65, 3.3],
    leadingAxle: 5.95,
    trailingAxle: -5.95,
    radius: 0.7,
    runnerRadius: 0.425,
    chimney: 4.96,
    height: 4.55,
    boilerZ: 3.08,
    stroke: 0.66,
    driveIndex: 2,
  },
  t16: {
    model: 'Preußische T 16',
    number: 'T 16 · 8115',
    length: 12.5,
    axles: [-3.18, -1.73, -0.28, 1.17, 2.62],
    radius: 0.675,
    chimney: 4.54,
    height: 4.39,
    boilerZ: 2.7,
    stroke: 0.66,
    driveIndex: 1,
    cylinderOffset: -0.22,
  },
  t15: {
    model: 'Preußische T 15',
    number: 'T 15 · 8004',
    length: 11.91,
    axles: [-3.475, -2.045, 0.705, 2.005, 3.385],
    radius: 0.6,
    chimney: 3.78,
    boilerZ: 2.43 - T15_DROP,
    height: 4.14 - T15_DROP,
    pivot: 0.14,
  },
  t141: {
    model: 'Preußische T 14.1',
    number: 'T 14.1 · 8930',
    length: 14.5,
    axles: [-1.8, -0.3, 1.2, 2.7],
    leadingAxle: 5.1,
    trailingAxle: -4.2,
    radius: 0.675,
    chimney: 5.155,
    boilerZ: 2.79,
    height: 4.25,
  },
  t14: {
    model: 'Preußische T 14',
    number: 'T 14 · 8504',
    length: 13.8,
    axles: [-1.875, -0.375, 1.125, 2.625],
    leadingAxle: 5.025,
    trailingAxle: -4.275,
    radius: 0.675,
    chimney: 5.08,
    boilerZ: 2.79,
    height: 4.18,
  },
  t10: {
    model: 'Preußische T 10',
    number: 'T 10 · 6213',
    length: 11.8,
    axles: [-3.98, -1.63, 0.25],
    leadingAxle: 4.02,
    bogieRear: 1.88,
    radius: 0.875,
    chimney: 4.27,
    boilerZ: 2.75,
    height: 4.22,
  },
  t8: {
    model: 'Preußische T 8',
    number: 'T 8 · 6210',
    length: 9.46,
    axles: [-2.05, -0.35, 1.35],
    radius: 0.675,
    chimney: 3.32,
    height: 4.19,
  },
  t7: {
    model: 'Preußische T 7',
    number: 'T 7 · 6209',
    length: 9.56,
    axles: [-2.28, -0.43, 1.42],
    radius: 0.665,
    chimney: 3.42,
    height: 4.12 - T7_LOWER,
  },
  t6: {
    model: 'Preußische T 6',
    number: 'T 6 · 2201',
    length: 13.4,
    axles: [-2.05, -0.2, 1.65],
    leadingAxle: 4.3,
    trailingAxle: -4.7,
    radius: 0.75,
    chimney: 3.54,
    height: 4.06,
  },
  t52: {
    model: 'Preußische T 5.2',
    number: 'T 5.2 · 6207',
    length: 10.856,
    axles: [-3.1, -0.6],
    leadingAxle: 3.85,
    bogieRear: 1.75,
    leadingRadius: 0.4,
    radius: 0.8,
    chimney: 3.3,
    height: 4.13,
  },
  t51: {
    model: 'Preußische T 5.1',
    number: 'T 5.1 · 6206',
    length: 11.685,
    axles: [1, -1],
    leadingAxle: 3.4,
    trailingAxle: -3.4,
    radius: 0.8,
    chimney: 3.12,
    height: 4.13,
  },
  t11: {
    model: 'Preußische T 11',
    number: 'T 11 · 7510',
    length: T11.length,
    axles: T11.axles,
    leadingAxle: T11.leadingAxle,
    radius: T11.radius,
    height: 4.2 + T11.boilerLift,
  },
  t12: {
    model: 'Preußische T 12',
    tankFront: 1.5,
    cabFront: -2.28,
    chimney: 4.12,
    boilerZ: 2.5,
    number: 'T 12 · 8703',
    length: 11.8,
    axles: [-3, -1, 0.85],
    leadingAxle: 3.35,
    radius: 0.75,
    height: 4.26,
  },
  t91: {
    model: 'Preußische T 9.1',
    number: 'T 9.1 · 7270',
    length: 11.32,
    axles: [-1.495, 0.805, 2.705],
    leadingAxle: -3.88,
    radius: 0.675,
    height: 4.155,
    chimney: 3.925,
  },
  t92: {
    model: 'Preußische T 9.2',
    number: 'T 9.2 · 1832',
    length: 10.65,
    axles: [-2.975, -0.675, 1.225],
    leadingAxle: 3.625,
    radius: 0.675,
    height: 4.155,
    chimney: 3.59,
  },
  t93: {
    model: t9Models.t93,
    number: 'T 9.3 · 7081',
    length: 10.7,
    axles: [-2.75, -1.1, 0.55],
    leadingAxle: 3.25,
    radius: 0.675,
    height: 4.2,
  },
};
export type CityKey = keyof typeof baseLayouts;
export function cityRunners(key: CityKey) {
  const g = baseLayouts[key];
  if (!('leadingAxle' in g)) return [];
  if ('bogieRear' in g) return [g.leadingAxle, g.bogieRear];
  return 'trailingAxle' in g
    ? [g.leadingAxle, g.trailingAxle]
    : [g.leadingAxle];
}
export const cityLayouts = {
  ...baseLayouts,
  ...t13Layouts,
  t14el: {
    ...baseLayouts.t14,
    model: 'Elsaß-Lothringische T 14',
    number: 'T 14 · 8521',
  },
  t51o: {
    ...baseLayouts.t51,
    model: 'Oldenburgische T 5.1',
    number: 'T 5.1 · 185',
  },
  t9w: {
    ...baseLayouts.t93,
    model: t9Models.t9w,
    number: 'T 9 · 1102',
  },
};
export type CityVariant = keyof typeof cityLayouts;
export const cityBase = (key: CityVariant): CityKey =>
  isT13(key)
    ? 't11'
    : key === 't14el'
      ? 't14'
      : key === 't51o'
        ? 't51'
        : key === 't9w'
          ? 't93'
          : key;
export const cityVariants = Object.keys(cityLayouts) as CityVariant[];
export const cityKey = (model: string | undefined): CityVariant =>
  cityVariants.find((k) => cityLayouts[k].model === model) ?? 't11';
export const cityExtension = (key: CityVariant) =>
  (cityLayouts[key].length - T11.length) / 2;
