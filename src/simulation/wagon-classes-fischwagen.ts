import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import type { WagonDraft } from './wagon-classes';

export const fischwagenWagon: WagonDraft = {
  key: 'fischwagen',
  mark: 'Fischwagen',
  name: 'Sachsen · Fischzucht Stanislaus Kluth',
  model: G.model,
  group: 'Güter',
  shape: 'covered',
  since: 1914,
  axles: 3,
  axleBase: G.axleBase,
  length: G.length,
  weight: 17.5,
  capacity: 15,
  cab: 'always',
  loads: ['Seefisch'],
  goods: [{ commodity: 'Seefisch', amount: 15, duration: 5760 }],
  assumed: [
    'Länge über Puffer',
    'Achsstand',
    'Eigengewicht',
    'Höchstgeschwindigkeit',
  ],
  info: 'Dreiachsiger Privatwagen der Fischzucht Stanislaus Kluth in Schweinfurt bei Gröditz. Im Spiel transportiert er Fisch auf Eis in geflochtenen Körben. Bei den Königlich Sächsischen Staatseisenbahnen als 600145 P eingestellt.',
};
