import { quarrySite } from '../../simulation/quarry-site';
import { falkenriedSiding } from '../kit-facilities';
import { falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';

const TRAIN = ['lok-01', 'wagen-01', 'wagen-02', 'wagen-03'];

function build() {
  const network = falkenriedSiding('mine', 'Prellbock Schotterwerk');
  const fleet = falkenriedFleet();
  const head =
    quarrySite(network).distance +
    fleet['lok-01'].length +
    fleet['wagen-01'].length / 2;
  return levelState(
    network,
    TRAIN.map((id) => fleet[id]),
    [parked('c1', TRAIN, 'mine', head, 'Bereit')],
  );
}

export const level: TestLevel = {
  id: 'e2e-schotterwerk',
  title: { name: 'Testebene', kind: 'T 3 mit Wagen am Schotterwerk' },
  build,
};
