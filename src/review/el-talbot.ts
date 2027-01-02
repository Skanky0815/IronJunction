import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Talbot } from '../shared/el-talbot';

export function talbotPreview(t: Talbot) {
  const { key, number } = t;
  return wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    {
      id: key,
      number,
      owner: 'E.L.',
      administration: 'elsass',
    },
  );
}
