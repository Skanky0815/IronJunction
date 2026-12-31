import { saxA10Styles } from '../shared/saxon-a10';
import { highSideFreight } from './wagon-cargo';
import type { WagonDraft } from './wagon-classes';
const a10: WagonDraft = {
  group: 'Güter',
  model: 'Ommk · Offener Güterwagen, hohe Bordwand',

  key: 'ommk',
  pattern: 'A10',
  axleBase: 4.5,
  shape: 'high-open',
  mark: 'Ommk',
  name: 'Offener Güterwagen, hohe Bordwand',
  since: 1913,
  axles: 2,
  length: 9.1,
  weight: 10,
  capacity: 20,
  loads: ['Kohle', 'Koks', 'Erz', 'Sand', 'Rüben'],
  cab: 'optional',
  withCab: { length: 9.8, weight: 10.8, assumed: ['Eigengewicht'] },
  info: 'Verbandsbauart A10 mit 20 t Ladegewicht für Massengut, ab 1913 in über 200.000 Stück gebaut. Ab 1921 als Om bezeichnet.',
  assumed: ['Eigengewicht'],
  goods: highSideFreight(),
};
export const a10Wagons: WagonDraft[] = [
  a10,
  ...saxA10Styles.map(({ key, number, cab, model, since }): WagonDraft => ({
    ...a10,
    ...(cab ? a10.withCab : {}),
    withCab: undefined,
    key,
    model,
    since,
    mark: 'Ommk(u)',
    name: 'Sächsischer Hochbordwagen ' + number,
    pattern: 'A10 · Sachsen ' + number,
    cab: cab ? 'always' : 'none',
    info:
      'Für bis zu 20 t Schüttgut. ' +
      (cab
        ? 'Die Handbremse im Bremserhaus braucht einen Bremser.'
        : 'Ungebremst ohne Bremserhaus.'),
  })),
];
