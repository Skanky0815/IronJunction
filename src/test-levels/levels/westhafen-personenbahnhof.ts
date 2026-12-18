import { lineState } from '../../simulation/line-blocks';
import { levelState, parked } from '../kit';
import { passengerTrain } from '../kit-coaches';
import { westhafenNetwork } from '../westhafen-network';
import type { TestLevel } from '../kit';

function build() {
  const network = westhafenNetwork();
  const vehicles = passengerTrain();
  const stop = network.stopMarkers.find((m) => m.id === 'H-P3')!;
  const track = network.edges.p3.geometry.length;
  const train = parked(
    'personenzug',
    vehicles.map((v) => v.id),
    'p3',
    track - stop.position.distance,
    'Bereit',
  );
  train.path[0].direction = -1;
  const s = levelState(network, vehicles, [train]);
  s.lineBlocks = network.lines.map(({ id }) => lineState(s, id));
  s.interlockingMode = 'manual';
  return s;
}

export const level: TestLevel = {
  id: 'westhafen-personenbahnhof',
  title: { name: 'Westhafen', kind: 'Personenbahnhof · Ww und Wo' },
  build,
};
