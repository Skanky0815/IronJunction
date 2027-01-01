import { mixedKeys } from '../../shared/bay-mixed';
import { mixedPreview } from '../../review/bay-mixed';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'baywechsel' : 'baywechsel-gegen',
    title: { name: 'Bayern', kind: 'Fakultativwagen und Nwl' },
    build: () =>
      scene(
        mixedKeys.map((k) => ({ ...mixedPreview(k), facing })),
        'Bayern · Blatt 278 und 280',
        'bayern',
      ),
  }));
}
