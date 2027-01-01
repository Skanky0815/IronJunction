import { bayCoveredSize, type BayCovered } from '../shared/bay-covered';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function bayCoveredVehicle(t: BayCovered, facing: 1 | -1 = 1) {
  const base = wagonClasses.find((c) => c.key === 'nm')!;
  return {
    ...wagonVehicle(base, {
      id: t.id,
      number: t.number,
      owner: 'K.Bay.Sts.B.',
      administration: 'bayern',
    }),
    model: t.model,
    length: bayCoveredSize.length,
    weight: t.cab ? base.weight : 12.1,
    capacity: t.cab ? 15 : 0,
    brakeCab: t.cab,
    facing,
  };
}
