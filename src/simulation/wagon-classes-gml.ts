import { coveredFreight } from './wagon-cargo';
import { GML_GEOMETRY as G } from '../shared/gml-geometry';
import type { WagonDraft } from './wagon-classes';
export const gmlWagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'gmlcab' : 'gml',
  mark: 'Gml',
  name: 'Großräumiger gedeckter Güterwagen' + (cab ? ' mit Bremserhaus' : ''),
  model: cab ? G.cabModel : G.model,
  group: 'Güter',
  shape: 'covered',
  pattern: 'A9',
  since: 1914,
  axles: 2,
  axleBase: G.axleBase,
  length: cab ? G.cabLength : G.plainLength,
  weight: cab ? 13.3 : 12.5,
  capacity: 15,
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'gmlcab' }),
  loads: ['Stückgut', 'Hohlglas', 'Möbel'],
  goods: coveredFreight(14, 110, 5),
  assumed: ['Eigengewicht'],
  info:
    'Großräumiger gedeckter Wagen mit Tonnendach für leichte, sperrige und nässeempfindliche Güter. Im Spiel bis zu 14 t Stückgut. ' +
    (cab
      ? 'Mit besetzbarem Bremserhaus und Handbremse.'
      : 'Ungebremste Ausführung ohne Bühne.'),
}));
