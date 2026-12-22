import { bayPlatformWagon, platformShunt } from '../bay-platform-wagon';
import type { TestLevel } from '../kit';
export function bay349Wagon(mode = 'empty', index = 0) {
  return bayPlatformWagon('bay349', mode, index);
}
export function levels(): TestLevel[] {
  return ([1, -1] as const).map((end) => ({
    id: end === 1 ? 'bay349' : 'bay349-reverse',
    title: {
      name: 'Testebene',
      kind:
        'Bayern · R Bay 90 · Blatt 349' + (end === 1 ? '' : ' · Gegenrichtung'),
    },
    build: () => platformShunt('bay349', end),
  }));
}
