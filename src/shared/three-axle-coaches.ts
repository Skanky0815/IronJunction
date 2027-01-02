import { schwerinModels } from './schwerin';
import { prussianAdditions } from './prussian-three-axle';
export const saloons = {
  old90: {
    model: 'Salon3 Old 90 · Hofwagen',
    number: '1',
    length: 12.8,
    pivot: 4.25,
    centers: [-5.28, -3.22, -2.36, -1.34, -0.16, 1.04, 2.21, 3.37, 5.28],
  },
  old91: {
    model: 'Salon3 Old 91 · Aussichtswagen',
    number: '26',
    length: 12,
    pivot: 3.45,
    centers: [-3.89, -2.89, -1.94, -0.94, 0.09, 1.15, 2.21, 3.52, 4.62],
  },
};
export const salonKeys = ['old90', 'old91'] as const;
export const salonStep = (key: Saloon, end: number) => ({
  x: key === 'old91' ? -4.91 : end * 4.46,
  y: end * 1.55,
  z: 0.605,
});
export type Saloon = keyof typeof saloons;
export const isSaloon = (key: string): key is Saloon =>
  Object.hasOwn(saloons, key);
const regular = {
  ...prussianAdditions,
  mffed3i: {
    ...prussianAdditions.pr2653,
    model: schwerinModels.mffed3i,
    number: '508',
    detail: 'Schwerin',
  },
  pr1184: {
    model: 'BC3i · Preußischer Durchgangswagen II./III. Klasse',
    number: '1184',
    length: 12.8,
    pivot: 3.75,
    centers: [-4, -2.4, -0.8, 0.8, 2.4, 4],
  },
  bay1270: {
    model: 'ABi · Bayerischer Durchgangswagen I./II. Klasse',
    number: '1270',
    length: 13.574,
    pivot: 4.625,
    centers: [-4.35, -2.6, -0.52, 1.56, 3.64],
  },
};
export const regularThreeKeys = Object.keys(regular);
export const threeAxle = { ...regular, ...saloons };
export type ThreeAxle = keyof typeof threeAxle;
export const isThreeAxle = (k: string): k is ThreeAxle =>
  Object.hasOwn(threeAxle, k);

export function salonChairs(short: boolean): [number, number, number][] {
  const center = short ? 1.75 : 2.12;
  return [
    ...[-1, 1].flatMap((d): [number, number, number][] => [
      [center + d * 0.75, -0.49, d],
      [center + d * 0.75, 0.49, d],
    ]),
    ...((short
      ? [
          [3.52, -0.65, -1],
          [3.52, 0.65, -1],
          [-0.44, 0, 1],
          [-3.55, 0, -1],
        ]
      : [
          [-5.32, -0.49, -1],
          [5.3, -0.49, 1],
        ]) as [number, number, number][]),
  ];
}
