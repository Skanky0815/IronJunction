import { wagonClass, wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Topf } from '../shared/topf';

export function topfVehicle(t: Topf, facing: 1 | -1 = 1) {
  const spec = wagonClass(t.model);
  const base = spec ?? wagonClasses.find((c) => c.key === 'kessel')!;
  return {
    ...wagonVehicle(base, {
      id: 'topf-' + t.id,
      number: t.number,
      owner: t.owner,
      administration: 'bayern',
    }),
    model: t.model,
    length: t.length,
    capacity: spec?.capacity ?? 0,
    brakeCab: t.stand === 'cab',
    facing,
  };
}
