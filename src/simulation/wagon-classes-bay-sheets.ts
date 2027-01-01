import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import type { WagonDraft } from './wagon-classes';
import { coveredGoods } from './wagon-classes-saxon-freight';
import { freightLoad } from './wagon-cargo';

function draft(gl: boolean, cab: boolean): WagonDraft {
  const sheet = gl ? 'bay258' : 'bay301';
  const variant = cab ? (`${sheet}-cab` as const) : sheet;
  return {
    ...FLAT_WAGON_VARIANTS[variant],
    key: variant.replace('-', ''),
    mark: gl ? 'Gl' : 'VOmz',
    name:
      (gl ? 'Gl Bay 82' : 'Großviehwagen VO') +
      (cab ? ' mit Bremserhaus' : ' ohne Bremse'),
    group: 'Güter',
    shape: gl ? 'covered' : 'high-open',
    pattern: gl ? 'Bayern · Blatt 258' : 'Bayern · Blatt 301',
    since: gl ? 1882 : 1894,
    axles: 2,
    weight: (gl ? 9 : 8) + (cab ? 1 : 0),
    capacity: gl ? 10 : 15,
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: sheet + 'cab' }),
    loads: gl ? ['Stückgut', 'Kartoffeln', 'Getreidesäcke'] : ['Vieh'],
    goods: gl ? coveredGoods(10) : [freightLoad('Vieh', 15, 10)],
    assumed: [
      'Eigengewicht',
      'Höchstgeschwindigkeit',
      ...(cab ? ['Bremsgewicht'] : []),
    ],
    info: sheetInfo(gl, cab),
  };
}
function sheetInfo(gl: boolean, cab: boolean) {
  return (
    (gl
      ? 'Gedeckter Zweiachser für 10 t Stückgut, Kartoffeln oder Getreidesäcke. '
      : 'Offener Großviehwagen mit zwei Meter hohen Bordwänden für 15 t Vieh. ') +
    (cab ? 'Handbremse nur mit Bremser.' : 'Ungebremst.')
  );
}
export const baySheetClasses = [true, false].flatMap((gl) => [
  draft(gl, false),
  draft(gl, true),
]);
const ranges: Record<string, [number, number][]> = {
  bay258: [[39051, 39090]],
  bay258cab: [[39001, 39050]],
  bay301: [
    [48701, 48712],
    [48726, 48737],
  ],
  bay301cab: [
    [48713, 48725],
    [48738, 48925],
  ],
};
export function baySheetNumber(key: string, serial: number) {
  if (!Object.hasOwn(ranges, key)) return;
  for (const [first, last] of ranges[key]) {
    const count = last - first + 1;
    if (serial <= count) return format(first + serial - 1);
    serial -= count;
  }
  return format(
    (key.startsWith('bay258') ? 39091 : 48926) +
      2 * (serial - 1) +
      Number(key.endsWith('cab')),
  );
}
function format(n: number) {
  return String(n).replace(/(\d{3})$/, ' $1');
}
