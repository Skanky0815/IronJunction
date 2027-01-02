import { schwerinModels } from './schwerin';
import { prussianAdditions } from './prussian-three-axle';
export const threeAxle = {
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
export type ThreeAxle = keyof typeof threeAxle;
export const isThreeAxle = (k: string): k is ThreeAxle =>
  Object.hasOwn(threeAxle, k);
