import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import type { WagonDraft } from './wagon-classes';
import { coveredGoods, coveredInfo } from './wagon-classes-saxon-freight';

export const elCoveredWagons: WagonDraft[] = [false, true].map(
  (cab): WagonDraft => ({
    key: cab ? 'elgmcab' : 'elgm',
    ...FLAT_WAGON_VARIANTS[cab ? 'elgm-cab' : 'elgm'],
    mark: 'Gm',
    name: 'E.L. Gm ' + (cab ? 'mit Bremserhaus' : 'ohne Bremse'),
    group: 'Güter',
    shape: 'covered',
    pattern: 'E.L. · II b 3 · Skizze 83',
    since: cab ? 1899 : 1898,
    axles: 2,
    weight: cab ? 10.255 : 9.21,
    capacity: 15,
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: 'elgmcab' }),
    loads: ['Stückgut', 'Kartoffeln', 'Getreidesäcke'],
    goods: coveredGoods(15),
    assumed: cab ? ['Bremsgewicht'] : [],
    info: coveredInfo(15, cab),
  }),
);

export function elGmNumber(cab: boolean, serial: number) {
  const count = cab ? 9 : 61;
  return String(
    serial <= count
      ? (cab ? 33184 : 33106) + serial - 1
      : 35000 + 2 * (serial - count - 1) + Number(cab),
  );
}
