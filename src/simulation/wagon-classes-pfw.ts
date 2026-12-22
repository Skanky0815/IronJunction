import { freightLoad } from './wagon-cargo';
import { PFW_GEOMETRY as G } from '../shared/pfw-geometry';
import type { WagonDraft } from './wagon-classes';
export const pfwWagon: WagonDraft = {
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
  loads: ['Pferde'],
  goods: [freightLoad('Pferde', 5, 10)],
  assumed: [
    'Gattungszeichen',
    'Eigengewicht',
    'Ladegewicht',
    'Höchstgeschwindigkeit',
    'Baujahr',
  ],
  info: 'Dreiachsiger Pferdewagen der preußisch-hessischen Staatsbahnen mit zwei Stallräumen für je zwei bis drei Pferde, Begleiterraum in der Mitte und Bremserhaus. Fährt im Spiel nur im Militärsonderzug.',
};
