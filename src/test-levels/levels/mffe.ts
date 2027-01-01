import { mffeKeys, mffeWagon } from '../../review/mffe';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'mffe' : 'mffe-gegen',
    title: { name: 'Mecklenburg', kind: 'G und Wärmeschutzwagen' },
    build: () =>
      scene(
        mffeKeys.map((k) => ({ ...mffeWagon(k), facing })),
        'Mecklenburg · G und Wärmeschutzwagen',
        'mecklenburg',
      ),
  }));
}
