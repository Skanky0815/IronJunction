import { bayPlatformWagon, platformShunt } from '../bay-platform-wagon';
import type { TestLevel } from '../kit';
export function bay358Wagon(mode = 'empty', index = 0) {
  return bayPlatformWagon('bay358', mode, index);
}
export const level: TestLevel = {
  id: 'bay358',
  title: { name: 'Testebene', kind: 'Bayern · Plattformwagen Blatt 358 I' },
  build: () => platformShunt('bay358', 1),
};
