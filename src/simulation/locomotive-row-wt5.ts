import { WT5 } from '../shared/wt5-geometry';
import type { LocomotiveRow } from './locomotive-rows';
export const wt5: LocomotiveRow = {
  key: 'wt5',
  short: 'T 5',
  serial: WT5.serial,
  tender: false,
  axles: "1'C1' h2t",
  since: 1910,
  afterPeriod: false,
  length: WT5.length,
  weight: 69.5,
  power: 647,
  maxSpeed: 75,
  tractiveEffort: null,
  coal: 3,
  water: 8.66,
  built: 96,
  use: 'Personenzüge auf Haupt- und Nebenstrecken',
  info: 'Heißdampftenderlok der Maschinenfabrik Esslingen.',
  assumed: ['Anfahrzugkraft'],
  source: 'https://de.wikipedia.org/wiki/Württembergische_T_5',
};
