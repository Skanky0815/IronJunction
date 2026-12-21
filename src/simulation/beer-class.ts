import { BEER_MODEL } from '../shared/beer-wagon';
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
