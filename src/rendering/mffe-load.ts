import { churn } from './cold-freight';
import { fishBasket } from './fish-basket';
import { g10Crates } from './covered-cargo';
import { freightSacks } from './freight-sacks';
import { point } from './modular/assembly';
import { flatWagonPart as part, type FlatWagonLoad } from './flat-wagon-spec';
import type { Vehicle } from '../shared/types';

export type MffeLoad = {
  bulk: 'covered';
  goods: 'milk' | 'fish' | 'crates' | 'potatoes' | 'grain';
  fill: number;
};
export function mffeLoad(
  v: Pick<Vehicle, 'load' | 'cargo'>,
  thermal: boolean,
): FlatWagonLoad {
  const goods = thermal ? cold(v.cargo) : dry(v.cargo);
  if (!goods || v.load <= 0) return 'empty';
  const capacity = goods === 'milk' ? 12 : 15;
  return {
    bulk: 'covered',
    goods,
    fill: Math.min(4, Math.ceil((4 * v.load) / capacity)) / 4,
  };
}
function cold(c: string) {
  return c === 'Seefisch' ? 'fish' : c === 'Rohmilch' ? 'milk' : null;
}
function dry(c: string) {
  return c === 'Kartoffeln'
    ? 'potatoes'
    : c === 'Getreidesäcke'
      ? 'grain'
      : c === 'Stückgut'
        ? 'crates'
        : null;
}
export function mffeCargo(x: number, load: FlatWagonLoad) {
  if (typeof load === 'string' || load.bulk !== 'covered' || load.fill <= 0)
    return [];
  const { goods, fill } = load;
  if (goods === 'crates')
    return g10Crates(fill < 1).map((q) =>
      part('cargo:crates', q.shapes, point(x, 0, -0.12)),
    );
  if (goods === 'grain' || goods === 'potatoes')
    return [-1, 1].map((side) =>
      part(
        'cargo:sacks:' + side,
        freightSacks(0, side * 0.86, 0, goods, fill < 1 ? 1 : 2),
        point(x, 0, 1.2),
      ),
    );
  return [-0.3, 0.3, -0.9, 0.9].slice(0, 4 * fill).flatMap((y, i) =>
    [-1, 1].map((d) => {
      const id = 'flat:cargo:' + goods + ':' + i + ':' + d;
      if (goods === 'fish')
        return fishBasket(id, point(x + d * 0.375, y, 1.2), 'flat');
      return part(
        id.slice(5),
        [...churn(d * 0.25, 0), ...churn(d * 0.75, 0)],
        point(x, y, 1.2),
      );
    }),
  );
}
