import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { wagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { mffeNumber } from '../simulation/wagon-classes-mffe';
export const mffeKeys = ['mffeg', 'mffeg-cab', 'mffen', 'mffen-cab'] as const;
const cargo: Record<string, string> = {
  crates: 'Stückgut',
  potatoes: 'Kartoffeln',
  grain: 'Getreidesäcke',
  milk: 'Rohmilch',
  fish: 'Seefisch',
};
export function mffeWagon(key: (typeof mffeKeys)[number], mode = 'empty') {
  const spec = wagonClass(FLAT_WAGON_VARIANTS[key].model)!;
  const wagon = wagonVehicle(spec, {
    id: key,
    number: mffeNumber(spec.key, 1)!,
    owner: 'M.F.F.E.',
  });
  const load = spec.goods?.find((g) => g.commodity === cargo[mode]);
  if (load) {
    wagon.cargo = load.commodity;
    wagon.load = load.amount;
  }
  return { ...wagon, facing: 1 as const };
}
