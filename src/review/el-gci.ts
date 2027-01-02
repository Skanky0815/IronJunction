import { elGci, type GciKey } from '../shared/el-gci';
import { wagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function gciPreview(key: GciKey) {
  const spec = elGci[key];
  return {
    ...wagonVehicle(wagonClass(spec.name)!, {
      id: key,
      number: spec.number,
      owner: 'E.L.',
      administration: 'elsass',
    }),
    facing: key === 'elMan' ? (-1 as const) : (1 as const),
  };
}
