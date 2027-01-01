import { wagonClass, wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { BayTank } from '../shared/bay-tanks';

export function bayTankVehicle(t: BayTank, facing: 1 | -1 = 1) {
  const spec = wagonClass(t.model);
  const base = spec ?? wagonClasses.find((c) => c.key === 'kessel')!;
  return {
    ...wagonVehicle(base, {
      id: 'bay-' + t.number,
      number: t.number,
      owner: t.owner,
      administration: 'bayern',
    }),
    model: t.model,
    length: t.length,
    capacity: spec?.capacity ?? 0,
    brakeCab: t.cab,
    facing,
  };
}
