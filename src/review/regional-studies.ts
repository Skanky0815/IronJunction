import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';
export const regionalIds = ['mffe4920', 'goe16614'] as const;
export function regionalStudy(id: (typeof regionalIds)[number]) {
  const x = id === 'mffe4920';
  const c = wagonClasses.find((w) => w.key === id)!;
  const v = wagonVehicle(c, {
    id,
    number: x ? '4920' : '16614',
    owner: x ? 'M.F.F.E.' : 'G.O.E.',
    administration: x ? 'mecklenburg' : 'oldenburg',
  });
  return v;
}
