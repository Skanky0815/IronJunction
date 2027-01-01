import type { TestLevel } from '../kit';
import { rostockPreview } from '../rostock-tank';
import { scene } from './wue08';

export function levels(): TestLevel[] {
  return ([1, -1] as const).map((facing) => ({
    id: facing === 1 ? 'mffep' : 'mffep-gegen',
    title: {
      name: 'Rostock 502 056 P',
      kind: 'Formvergleich · mit und ohne Bremserhaus',
    },
    build: () =>
      scene(
        [false, true].map((cab) => ({ ...rostockPreview(cab), facing })),
        'Dieckmann & Betcke · Petroleum',
        'mffep',
      ),
  }));
}
