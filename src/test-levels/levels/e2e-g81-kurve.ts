import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import {
  CURVE_RADIUS as RADIUS,
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
} from '../kit';
import type { TestLevel } from '../kit';

const SWEEP = Math.PI / 3;
const RUN = 80;

function build() {
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.freight);
  const head = RUN + (RADIUS * SWEEP) / 2 + locomotive.length / 2;
  return levelState(
    curvedSiding(RUN, SWEEP),
    [locomotive],
    [parked('g81', [locomotive.id], 'bogen', head, 'G8.1 im Gleisbogen')],
  );
}

export const level: TestLevel = {
  id: 'e2e-g81-kurve',
  title: { name: 'Testebene', kind: 'G 8.1 im Gleisbogen' },
  build,
};
