import { glaskasten } from '../../review/glaskasten-preview';
import type { TestLevel } from '../kit';
import { locoComparison } from '../kit-loco-comparison';
export const level: TestLevel = {
  id: 'ptl-vergleich',
  title: {
    name: 'Glaskasten · Bayern und Preußen',
    kind: '4529 · Altona 6081',
  },
  build: () =>
    locoComparison(
      'Glaskasten',
      [glaskasten('bayern'), glaskasten('preussen')],
      22,
      10,
      9,
    ),
};
