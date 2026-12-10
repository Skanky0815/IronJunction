import {
  CURVE_RADIUS as RADIUS,
  curvedSiding,
  levelState,
  parked,
} from '../kit';
import type { TestLevel } from '../kit';
import { g3Locomotive } from '../kit-g3';

const SWEEP = Math.PI / 3;
const RUN = 80;

function build() {
  const locomotive = g3Locomotive();
  const head = RUN + (RADIUS * SWEEP) / 2 + locomotive.length / 2;
  return levelState(
    curvedSiding(RUN, SWEEP),
    [locomotive],
    [parked('g3', [locomotive.id], 'bogen', head, 'G 3 im Gleisbogen')],
  );
}

export const level: TestLevel = {
  id: 'g3-kurve',
  title: { name: 'Testebene', kind: 'G 3 im Gleisbogen' },
  build,
};
