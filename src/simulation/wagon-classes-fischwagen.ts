import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import type { WagonDraft } from './wagon-classes';

export const fischwagenWagon: WagonDraft = {
  key: 'fischwagen',
  mark: 'Fischwagen',
  name: 'Südbahn · Gastbauart',
  model: G.model,
  group: 'Güter',
  shape: 'covered',
  since: 1914,
  axles: 3,
  axleBase: G.axleBase,
  length: G.length,
  weight: 17.5,
  capacity: 17.15,
  cab: 'none',
  loads: ['Lebende Fische in Wasserbehältern'],
  assumed: ['Höchstgeschwindigkeit'],
  info: 'Dreiachsige Gastbauart nach Röll (1914, Abb. 81), keine preußische Bauart: zwei Wasserbehälter, eigener Maschinenraum und seitliche Ladeklappen. Nur Katalog und Vorschau, kein Kauf oder Frachtauftrag.',
};
