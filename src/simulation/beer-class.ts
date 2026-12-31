import { WAGON_SPEEDS } from './wagon-speeds';
import { ESS } from '../shared/esslingen';
import { FELD_MODEL, BEER_MODEL } from '../shared/beer-wagon';
import type { WagonClass } from './wagon-classes';

export const beerClass: WagonClass = {
  key: 'bierwagen',
  mark: 'BI',
  name: 'Bierwagen',
  model: BEER_MODEL,
  group: 'Güter',
  shape: 'refrigerated',
  since: 1900,
  axles: 2,
  axleBase: 3.65,
  length: 8.24,
  weight: 12,
  capacity: 15,
  maxSpeed: 65,
  suppliers: ['bayern'],
  loads: ['Bier'],
  cab: 'optional',
  withCab: { length: 8.8, weight: 12, axleBase: 4, assumed: ['Eigengewicht'] },
  goods: [{ commodity: 'Bier', amount: 15, duration: 5760 }],
  info: 'Isolierter Wagen für Bierfässer mit Eiskästen im Dachaufsatz.',
  assumed: [
    'Baujahr',
    'Eigengewicht',
    'Tragfähigkeit',
    'Höchstgeschwindigkeit',
    'Länge über Puffer',
  ],
};

export const feldClass: WagonClass = {
  ...beerClass,
  key: 'feld7249',
  maxSpeed: WAGON_SPEEDS.feld7249,
  name: 'Bierwagen · Feldschlößchen Dresden',
  model: FELD_MODEL,
  since: 1895,
  axleBase: 4,
  length: 8.8,
  cab: 'always',
  withCab: undefined,
  suppliers: ['sachsen'],
  info: 'Isolierter Dresdner Bierwagen mit Bremserhaus und zwei Eiskästen im Dachaufsatz.',
};

export const esslingenClass: WagonClass = {
  ...beerClass,
  key: 'esslingen',
  mark: '600048 P',
  name: ESS.model,
  model: ESS.model,
  axleBase: ESS.axleBase,
  length: 8.8,
  cab: 'always',
  withCab: undefined,
  suppliers: ['wuerttemberg'],
  info: 'Isolierter Privatwagen für Bierfässer mit zweiflügeligen Ladetüren.',
  assumed: [
    'Baujahr',
    'Eigengewicht',
    'Höchstgeschwindigkeit',
    'Länge über Puffer',
  ],
};
