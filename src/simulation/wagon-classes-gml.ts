import { GML_GEOMETRY as G } from '../shared/gml-geometry';
import type { WagonClass } from './wagon-classes';
export const gmlWagons: WagonClass[] = [false, true].map((cab) => ({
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
  loads: ['Stückgut', 'Schnittholz', 'Hohlglas', 'Möbel'],
  goods: [
    { commodity: 'Stückgut', amount: 14, duration: 110 },
    { commodity: 'Schnittholz', amount: 14, duration: 150 },
  ],
  assumed: ['Eigengewicht'],
  info:
    'Großräumiger gedeckter Wagen mit Tonnendach für leichte, sperrige und nässeempfindliche Güter. Im Spiel bis zu 14 t Stückgut oder Schnittholz. ' +
    (cab
      ? 'Mit besetzbarem Bremserhaus und Handbremse.'
      : 'Ungebremste Ausführung ohne Bühne.'),
}));
