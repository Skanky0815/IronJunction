import { ptlSetup, ptlZoom } from './asset-lab-ptl';
import { s36Setup, s36Zoom } from './asset-lab-s36';
import { t18Setup, t18Zoom } from './asset-lab-t18';
import { g81Setup, g81Zoom } from './asset-lab-g81';
import { p8Setup, p8Zoom } from './asset-lab-p8';
import { s9Setup, s9Zoom } from './asset-lab-s9';
import {
  t161HatchSetup,
  t161CabSetup,
  hatchZoom,
  cabZoom,
  t161RearSetup,
  rearZoom,
  t161Setup,
} from './asset-lab-t161';
import { g3Setup, g3Zoom } from './asset-lab-g3';
import { s1Setup, g12Setup, g10lSetup, g10lZoom } from './asset-lab-g10l';
import { t11Setup, t11Zoom } from './asset-lab-t11';
import { t3Setup, t3Zoom } from './asset-lab-t3';

const LOCOMOTIVES: [() => boolean, () => number][] = [
  [p8Setup, p8Zoom],
  [s9Setup, s9Zoom],
  [t161HatchSetup, hatchZoom],
  [t161CabSetup, cabZoom],
  [t161RearSetup, rearZoom],
  [s36Setup, s36Zoom],
  [ptlSetup, ptlZoom],
  [t18Setup, t18Zoom],
  [t161Setup, t11Zoom],
  [g3Setup, g3Zoom],
  [s1Setup, g10lZoom],
  [g12Setup, g10lZoom],
  [g10lSetup, g10lZoom],
  [g81Setup, g81Zoom],
  [t11Setup, t11Zoom],
  [t3Setup, t3Zoom],
];

export function locomotiveZoom() {
  return LOCOMOTIVES.find(([setup]) => setup())?.[1]() ?? null;
}

export const locomotiveSetup = () => LOCOMOTIVES.some(([setup]) => setup());
