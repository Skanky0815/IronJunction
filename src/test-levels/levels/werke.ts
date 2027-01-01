import { levels as shifts } from './betriebsleben';
import type { TestLevel } from '../kit';

export function levels(): TestLevel[] {
  const { build } = shifts()[0];
  return [
    ['holz', 'Sägewerk'],
    ['schotter', 'Schotterwerk'],
  ].map(([key, name]) => ({
    id: 'werkhof-' + key,
    title: { name, kind: 'Gesamtanlage' },
    build,
  }));
}
