import { schwerinNumber } from '../shared/schwerin';
import { rostockNumber, rostockTanks } from '../shared/rostock-tank';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import type { WagonDraft } from './wagon-classes';
import { coveredGoods } from './wagon-classes-saxon-freight';
import { freightLoad } from './wagon-cargo';

function draft(thermal: boolean, cab: boolean): WagonDraft {
  const sheet = thermal ? 'mffen' : 'mffeg';
  const variant = cab ? (`${sheet}-cab` as const) : sheet;
  return {
    ...FLAT_WAGON_VARIANTS[variant],
    key: variant.replace('-', ''),
    mark: thermal ? 'N' : 'Gm',
    name:
      (thermal ? 'Wärmeschutzwagen' : 'Gedeckter Wagen') +
      (cab ? ' mit Bremserhaus' : ' ohne Bremse'),
    group: 'Güter',
    shape: thermal ? 'refrigerated' : 'covered',
    pattern: 'Mecklenburg · II d 8',
    since: 1903,
    axles: 2,
    weight: (thermal ? 11 : 9) + (cab ? 1 : 0),
    capacity: 15,
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: sheet + 'cab' }),
    ...operation(thermal, cab),
  };
}
function operation(
  thermal: boolean,
  cab: boolean,
): Pick<WagonDraft, 'loads' | 'goods' | 'assumed' | 'info'> {
  return {
    loads: thermal
      ? ['Rohmilch', 'Seefisch']
      : ['Stückgut', 'Kartoffeln', 'Getreidesäcke'],
    goods: thermal
      ? [
          freightLoad('Rohmilch', 12, 6),
          { commodity: 'Seefisch', amount: 15, duration: 5760 },
        ]
      : coveredGoods(15),
    assumed: assumed(cab),
    info:
      (thermal
        ? 'Isolierter Wagen für 12 t Rohmilch oder 15 t Seefisch. '
        : 'Für 15 t Stückgut, Kartoffeln oder Getreidesäcke. ') +
      (cab ? 'Handbremse nur mit Bremser.' : 'Ungebremst.'),
  };
}
export const mffeClasses = [false, true].flatMap((n) => [
  draft(n, false),
  draft(n, true),
]);
export const petroleumClasses = rostockTanks.map(
  ({ key, model, cab }): WagonDraft => ({
    key,
    model,
    mark: 'P',
    name: model.slice(4),
    pattern: 'Dieckmann & Betcke · Rostock',
    group: 'Güter',
    shape: 'tank',
    since: 1915,
    axles: 2,
    axleBase: 4.5,
    length: cab ? 9.9 : 9.2,
    weight: cab ? 10.9 : 10.1,
    capacity: 15,
    loads: ['Petroleum'],
    goods: [freightLoad('Petroleum', 15, 4)],
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: 'mffepcab' }),
    info:
      'Für 15 t Petroleum. ' +
      (cab ? 'Handbremse nur mit Bremser.' : 'Ungebremst.'),
    assumed: assumed(cab).filter((fact) => cab || fact !== 'Wagennummer'),
  }),
);

export function mffeNumber(key: string, serial: number) {
  const number = schwerinNumber(key, serial) ?? rostockNumber(key, serial);
  if (number) return number;
  if (key === 'mffe4920') return String(4919 + serial);
  const spec = mffeClasses.find((c) => c.key === key);
  if (spec)
    return String(Number(spec.model.split(' ').at(-1)) + 2 * (serial - 1));
}

function assumed(cab: boolean) {
  return [
    'Gebaut ab',
    'Baumuster',
    'Achsstand',
    'Eigengewicht',
    'Länge über Puffer',
    'Ladegewicht',
    'Wagennummer',
    ...(cab ? ['Bremsgewicht'] : []),
  ];
}
