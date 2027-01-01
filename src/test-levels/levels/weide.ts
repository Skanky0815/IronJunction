import { levels as business } from './betriebsleben';
import type { TestLevel } from '../kit';
export function levels(): TestLevel[] {
  return ['Rinder', 'Pferde'].map((name, i) => ({
    id: i ? 'weide-pferde' : 'weide-rinder',
    title: { name, kind: 'Weide · Westhafen' },
    build: business().find((l) => l.id === 'betrieb-kisten')!.build,
  }));
}
