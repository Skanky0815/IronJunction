import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function bayPlatformWagon(
  key: 'bay356' | 'bay358',
  mode: string,
  index: number,
) {
  const base = wagonClasses.find((c) => c.key === key)!;
  const v = wagonVehicle(base, {
    id: key + '-' + index,
    number: key === 'bay356' ? '77 ' + (526 + index) : 'Au 78 ' + (401 + index),
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
  const cargo =
    mode === 'boards' ? 'Schnittholz' : mode === 'logs' ? 'Rundholz' : 'Leer';
  const load = base.goods?.find((g) => g.commodity === cargo)?.amount ?? 0;
  return { ...v, cargo, load };
}
