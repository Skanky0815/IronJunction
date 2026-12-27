import { isT13, t13Layouts } from '../shared/t13-layout';
import { t9Models } from '../shared/t11-geometry';
import { T11 } from './t11-spec';
const baseLayouts = {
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
export const cityLayouts = {
  ...baseLayouts,
  ...t13Layouts,
  t9w: {
    ...baseLayouts.t93,
    model: t9Models.t9w,
    number: 'T 9 · 1102',
  },
};
export type CityVariant = keyof typeof cityLayouts;
export const cityBase = (key: CityVariant): CityKey =>
  isT13(key) ? 't11' : key === 't9w' ? 't93' : key;
export const cityVariants = Object.keys(cityLayouts) as CityVariant[];
export const cityKey = (model: string | undefined): CityVariant =>
  cityVariants.find((k) => cityLayouts[k].model === model) ?? 't11';
export const cityExtension = (key: CityVariant) =>
  (cityLayouts[key].length - T11.length) / 2;
