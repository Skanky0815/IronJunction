import {
  CURVE_RADIUS as RADIUS,
  curvedSiding,
  levelState,
  parked,
} from '../kit';
import type { TestLevel } from '../kit';
import { t161Locomotive } from '../kit-t161';

const SWEEP = Math.PI / 3;
const RUN = 80;

function build() {
  const locomotive = t161Locomotive();
  const head = RUN + (RADIUS * SWEEP) / 2 + locomotive.length / 2;
  return levelState(
    curvedSiding(RUN, SWEEP),
    [locomotive],
    [parked('t161', [locomotive.id], 'bogen', head, 'T 16.1 im Gleisbogen')],
  );
}

export const level: TestLevel = {
  id: 'e2e-t161-kurve',
  title: { name: 'Testebene', kind: 'T 16.1 im Gleisbogen' },
  build,
};
