import { SSML_GEOMETRY, saxSsmlStyles } from '../shared/ssml-geometry';
import { freightLoad } from './wagon-cargo';
import type { WagonDraft } from './wagon-classes';
const ssml: WagonDraft = {
  model: SSML_GEOMETRY.model,
  group: 'Güter',
  key: 'ssml',
  shape: 'flat',
  mark: 'SSml',
  name: 'Schienenwagen, vierachsig',
  since: 1913,
  axles: 4,
  length: SSML_GEOMETRY.length,
  pattern: 'A3',
  axleBase: SSML_GEOMETRY.axleBase,
  bogieBase: SSML_GEOMETRY.pivot * 2,
  weight: 17.4,
  capacity: 35,
  loads: ['Schnittholz', 'Schienen', 'Brückenträger', 'Eisen'],
  goods: [
    { commodity: 'Schnittholz', amount: 30, duration: 240 },
    freightLoad('Stahlprofile', 35, 5),
    freightLoad('Schienen', 35, 5),
    freightLoad('Maschinen', 35, 10),
    freightLoad('Größere Fahrzeuge', 35, 10),
  ],
  assumed: ['Länge über Puffer', 'Eigengewicht'],
  cab: 'always',
  info: 'Vierachsiger Schienenwagen der Verbandsbauart A3 mit Handbremse. Lädt bis zu 30 t Schnittholz oder 35 t Stahlprofile, Schienen, Maschinen oder größere Fahrzeuge.',
};
export const ssmlWagons: WagonDraft[] = [
  ssml,
  ...saxSsmlStyles.map(({ key, number, model }) => ({
    ...ssml,
    key,
    model,
    name: 'Sächsischer Schienenwagen ' + number,
    pattern: 'A3 · Sachsen ' + number,
    assumed: [...ssml.assumed, ...(number === '35453' ? ['Gebaut ab'] : [])],
    info:
      ssml.info +
      (number === '35453'
        ? ' Im Leerzustand sind die Steckrungen abgenommen.'
        : ' Die Steckrungen bleiben auch bei Leerfahrten eingesetzt.'),
  })),
];
