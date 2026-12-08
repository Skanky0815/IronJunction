import {
  CURVE_RADIUS as RADIUS,
  curvedSiding,
  levelState,
  parked,
} from '../kit';
import type { TestLevel } from '../kit';
import { s9Locomotive } from '../kit-s9';

const SWEEP = Math.PI / 3;
const RUN = 80;

function build() {
  const locomotive = s9Locomotive();
  const head = RUN + (RADIUS * SWEEP) / 2 + locomotive.length / 2;
  return levelState(
    curvedSiding(RUN, SWEEP),
    [locomotive],
    [parked('s9', [locomotive.id], 'bogen', head, 'S 9 im Gleisbogen')],
  );
}

export const level: TestLevel = {
  id: 's9-kurve',
  title: { name: 'Testebene', kind: 'S 9 im Gleisbogen' },
  build,
};
