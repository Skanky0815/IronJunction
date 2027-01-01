import { sheetKeys, baySheetWagon } from '../../review/bay-sheets';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'bayglvo' : 'bayglvo-gegen',
    title: { name: 'Bayern', kind: 'Gl und VO' },
    build: () =>
      scene(
        sheetKeys.map((k) => ({ ...baySheetWagon(k), facing })),
        'Bayern · Blatt 258 und 301',
        'bayern',
      ),
  }));
}
