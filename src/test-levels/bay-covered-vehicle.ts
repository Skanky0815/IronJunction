import { type BayCovered } from '../shared/bay-covered';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function bayCoveredVehicle(t: BayCovered, facing: 1 | -1 = 1) {
  const base = wagonClasses.find((c) => c.key === t.id)!;
  return {
    ...wagonVehicle(base, {
      id: t.id,
      number: t.number,
      owner: 'K.Bay.Sts.B.',
      administration: 'bayern',
    }),
    facing,
  };
}
