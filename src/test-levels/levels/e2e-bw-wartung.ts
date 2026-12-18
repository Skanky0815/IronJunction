import { slagPitGoal } from '../../simulation/slag-pit';
import { workshopGoal } from '../../simulation/workshop-goal';
import { applyCommand } from '../../simulation/engine';
import { createWorld } from '../../simulation/world';
import { networkSubset } from '../kit-subset';
import { levelState, parked, type TestLevel } from '../kit';

export function atOutdoorStand(stand: 'pit' | 'workshop' | 'shed') {
  const source = createWorld();
  const network = networkSubset(source.network, [
    'bwLead',
    'dwwMid',
    'coalLead',
    'smokebox',
    'coal',
    'shed',
    'shedLead',
    'shedTwo',
    'standby',
  ]);
  const t3 = source.vehicles['lok-01'];
  const goal = (
    stand !== 'pit'
      ? workshopGoal(network, stand === 'shed' ? 'shed' : 'smokebox')
      : slagPitGoal(network, t3.length, 1)
  )!;
  const c = parked('c1', [t3.id], goal.edgeId, goal.distance, 'Bereit');
  const s = levelState(network, [t3], [c]);
  t3.condition = 65;
  t3.facing = 1;
  t3.slagKg = 12.5;
  t3.smokeboxKg = 2.5;
  s.paused = true;
  return s;
}

function build() {
  const s = atOutdoorStand('workshop'),
    c = s.consists[0];
  applyCommand(s, { type: 'service', kind: 'smokebox', consistId: c.id });
  if (c.service) c.service.remaining -= 4;
  return s;
}
export const level: TestLevel = {
  id: 'e2e-bw-wartung',
  title: { name: 'Testebene', kind: 'Bw · Wartung und Besandung' },
  build,
};
