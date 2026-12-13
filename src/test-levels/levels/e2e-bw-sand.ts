import { sandSite } from '../../simulation/sand-service';
import { engineShedTrack } from '../kit-facilities';
import { falkenriedFleet, levelState, parked, type TestLevel } from '../kit';

function build() {
  const network = engineShedTrack();
  const t3 = falkenriedFleet()['lok-01'];
  const head = sandSite(network)!.distance - 8 + t3.length / 2;
  const c = parked('c1', [t3.id], 'shed', head, 'Bereit');
  const s = levelState(network, [t3], [c]);
  s.paused = false;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-bw-sand',
  title: { name: 'Testebene', kind: 'T 3 vor dem Sandturm' },
  build,
};
