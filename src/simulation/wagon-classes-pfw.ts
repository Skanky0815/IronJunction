import { PFW_GEOMETRY as G } from '../shared/pfw-geometry';
import type { WagonClass } from './wagon-classes';
export const pfwWagon: WagonClass = {
  key: 'pfw',
  mark: 'Gnfwl',
  name: 'Dreiachsiger Pferdewagen',
  model: G.model,
  group: 'Güter',
  shape: 'covered',
  since: 1900,
  axles: 3,
  axleBase: G.axleBase,
  length: G.length,
  weight: 13,
  capacity: 5,
  cab: 'always',
  maxSpeed: 80,
  loads: ['Pferde'],
  assumed: [
    'Gattungszeichen',
    'Eigengewicht',
    'Ladegewicht',
    'Höchstgeschwindigkeit',
    'Baujahr',
  ],
  info: 'Dreiachsiger Pferdewagen der preußisch-hessischen Staatsbahnen mit zwei Stallräumen für je zwei bis drei Pferde, Begleiterraum in der Mitte und Bremserhaus. Fährt im Spiel nur im Militärsonderzug.',
};
