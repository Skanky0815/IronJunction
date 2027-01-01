import { ciwlPreview } from '../../review/ciwl';
import { diningPreview } from '../../review/dining';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'ciwl',
  title: { name: 'CIWL', kind: 'Fourgon 1180 · WR 1883 · WL 1868' },
  build: () =>
    scene(
      [ciwlPreview('ciwl1180'), diningPreview('wr4u'), ciwlPreview('ciwl1868')],
      'CIWL',
      'ciwl',
    ),
};
