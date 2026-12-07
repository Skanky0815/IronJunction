import { coalDeliveryState } from '../kit-coal-delivery';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'bw-kohleanlieferung-gedreht',
  title: { name: 'Testebene', kind: 'Kohlenbansen · Wagen gedreht' },
  build: () => coalDeliveryState(-1),
};
