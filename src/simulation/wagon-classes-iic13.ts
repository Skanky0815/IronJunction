import { IIC13_GEOMETRY as G } from '../shared/iic13-geometry';
import type { WagonClass } from './wagon-classes';
export const iic13Wagon: WagonClass = {
  key: 'iic13',
  mark: 'G',
  name: 'Dreiachsiger gedeckter Güterwagen',
  model: G.model,
  group: 'Güter',
  shape: 'covered',
  pattern: 'II c 13',
  since: 1902,
  axles: 3,
  axleBase: G.axleBase,
  length: G.length,
  weight: 12.5,
  capacity: 15,
  cab: 'always',
  maxSpeed: 100,
  loads: ['Stückgut', 'Eilgut', 'Expressgut', 'nässeempfindliches Gut'],
  goods: [
    { commodity: 'Stückgut', amount: 14, duration: 100 },
    { commodity: 'Expressgut', amount: 8, duration: 60 },
  ],
  assumed: ['Länge über Puffer', 'Eigengewicht'],
  info: 'Preußischer dreiachsiger gedeckter Wagen mit Vereinslenkachsen, Bremserhaus sowie Hand- und Knorr-Druckluftbremse, gebaut für Eil- und Expressgut. In Schnellzügen bis 100 km/h zugelassen. Im Spiel bis zu 14 t Stückgut oder 8 t Expressgut.',
};
