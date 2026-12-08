import { g81Setup, g81Zoom } from './asset-lab-g81';
import { p8Setup, p8Zoom } from './asset-lab-p8';
import { s9Setup, s9Zoom } from './asset-lab-s9';
import { t11Setup, t11Zoom } from './asset-lab-t11';
import { t3Setup, t3Zoom } from './asset-lab-t3';

const LOCOMOTIVES: [() => boolean, () => number][] = [
  [p8Setup, p8Zoom],
  [s9Setup, s9Zoom],
  [g81Setup, g81Zoom],
  [t11Setup, t11Zoom],
  [t3Setup, t3Zoom],
];

export function locomotiveZoom() {
  return LOCOMOTIVES.find(([setup]) => setup())?.[1]() ?? null;
}
