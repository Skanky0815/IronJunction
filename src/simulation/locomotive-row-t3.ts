import {
  regionalLength,
  t3Regions,
  isMecklenburg,
  type T3Region,
} from '../shared/t3-regional';
import type { LocomotiveRow } from './locomotive-rows';
const series = {
  t3ma: [1884, 51, 'Regleraufsatz und außenliegende Einströmrohre'],
  t3mb: [1901, 15, 'Dampfdom und Allan-Steuerung'],
  t3mh: [1901, 2, 'Dampfdom und Heusinger-Steuerung'],
  t3o: [1898, 12, 'Heberleinbremse für den Nebenbahndienst'],
  t3or: [1909, 3, 'Rangierausführung ohne Heberleinbremse'],
} as const;
export function regionalT3Row(key: T3Region): LocomotiveRow {
  const { model, number } = t3Regions[key],
    m = isMecklenburg(key);
  const [since, built, detail] = series[key];
  return {
    key,
    short: model.slice(model.indexOf(' ') + 1),
    serial: number.split(' · ')[1],
    tender: false,
    axles: 'C n2t',
    since,
    built,
    afterPeriod: false,
    length: regionalLength,
    weight: m ? 29.94 : 32.36,
    power: 213,
    maxSpeed: 45,
    tractiveEffort: m ? 65 : 70,
    coal: 1,
    water: 4,
    use: key === 't3or' ? 'Rangierdienst' : 'Rangierdienst und Nebenbahnen',
    info: detail + '. Für kurze Rangiergleise geeignet.',
    assumed: ['Leistung', 'Anfahrzugkraft', 'Vorräte'],
    source:
      'https://de.wikipedia.org/wiki/' +
      (m ? 'Mecklenburgische' : 'Oldenburgische') +
      '_T_3',
  };
}
