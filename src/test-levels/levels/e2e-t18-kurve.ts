import {
  CURVE_RADIUS,
  curvedSiding,
  levelState,
  parked,
  type TestLevel,
} from '../kit';
import { initialFleet } from '../../simulation/world-fleet';
import {
  locomotiveClass,
  replenish,
} from '../../simulation/locomotive-classes';

function build() {
  const spec = locomotiveClass('Preußische T 18')!;
  const loco = {
    ...initialFleet()['lok-01'],
    id: 't18-8404',
    model: spec.model,
    number: 'T 18 · 8404',
    length: spec.length,
    weight: spec.weight,
    power: spec.power,
    tractiveEffort: spec.tractiveEffort!,
    maxSpeed: spec.maxSpeed,
  };
  replenish(loco);
  const run = 80,
    sweep = Math.PI / 3,
    head = run + (CURVE_RADIUS * sweep + loco.length) / 2;
  return levelState(
    curvedSiding(run, sweep),
    [loco],
    [parked('t18', [loco.id], 'bogen', head, 'T 18 im Gleisbogen')],
  );
}
export const level: TestLevel = {
  id: 'e2e-t18-kurve',
  title: { name: 'Testebene', kind: 'T 18 im Gleisbogen' },
  build,
};
