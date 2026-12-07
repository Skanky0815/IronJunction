import { coalDeliveryState } from '../kit-coal-delivery';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'bw-kohleanlieferung',
  title: { name: 'Testebene', kind: 'Kohlenbansen · Entladeseite' },
  build: coalDeliveryState,
};
