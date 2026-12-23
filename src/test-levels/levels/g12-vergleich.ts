import { g12Vehicle } from '../../review/g10l-vehicle';
import { g12Railways } from '../../shared/g12-family';
import { railways } from '../../shared/railways';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
function build() {
  const fleet = g12Railways.map((administration) => ({
    ...g12Vehicle(administration),
    id: 'g12-' + administration,
    owner: railways[administration],
  }));
  return locoComparison('G 12', fleet, 94, 25, 21);
}
export const level: TestLevel = {
  id: 'g12-vergleich',
  title: {
    name: 'G 12 · Vier Länderbahnen',
    kind: 'Preußen · Baden · Württemberg · Sachsen',
  },
  build,
};
