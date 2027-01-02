import { schwerinVehicle } from '../../review/schwerin';
import { schwerinKeys } from '../../shared/schwerin';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
function coaches(facing: 1 | -1) {
  return schwerinKeys.map((key) => {
    const car = schwerinVehicle(key);
    const baggage = key === 'mffepw3';
    return {
      ...car,
      facing,
      cargo: baggage ? 'Gepäck' : 'Reisende',
      load: baggage && facing === 1 ? 3 : 0,
    };
  });
}
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'schwerin' : 'schwerin-gegen',
    title: {
      name: 'M.F.F.E. · Schwerin',
      kind: 'C3 486 · D3i 508 · Pw3 P 860',
    },
    build: () => scene(coaches(facing), 'Reisezug Schwerin', 'mecklenburg'),
  }));
}
