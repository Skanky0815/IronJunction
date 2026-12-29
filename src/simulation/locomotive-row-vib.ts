import { VIB } from '../shared/vib-geometry';
import type { LocomotiveRow } from './locomotive-rows';
export const vib: LocomotiveRow = {
  key: 'vib',
  short: 'VI b',
  serial: VIB.serial,
  tender: false,
  axles: "1'C1' n2t",
  since: 1900,
  afterPeriod: false,
  length: VIB.length,
  weight: 65.3,
  power: 397,
  maxSpeed: 80,
  tractiveEffort: 89,
  coal: 2,
  water: 7,
  built: 74,
  use: 'Personenzüge auf Haupt- und Nebenstrecken',
  info: 'Frühe Nassdampftenderlok für die Höllentalbahn mit zwei verbundenen Dampfdomen.',
  assumed: [],
  source: 'https://de.wikipedia.org/wiki/Badische_VI_b',
};
