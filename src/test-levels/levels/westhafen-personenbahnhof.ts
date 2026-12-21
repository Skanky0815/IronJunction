import { lineState } from '../../simulation/line-blocks';
import { parked } from '../kit';
import { stationState } from '../../simulation/world';
import { passengerTrain } from '../kit-coaches';
import { stationDefinition } from '../../simulation/district';
import type { TestLevel } from '../kit';

function build() {
  const station = stationDefinition('westhafen');
  const network = station.network();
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
  const fleet = Object.fromEntries(vehicles.map((v) => [v.id, v]));
  const s = stationState(station, network, false, {
    vehicles: fleet,
    consists: [train],
  });
  s.lineBlocks = network.lines.map(({ id }) => lineState(s, id));
  s.interlockingMode = 'manual';
  return s;
}

export const level: TestLevel = {
  id: 'westhafen-personenbahnhof',
  title: { name: 'Westhafen', kind: 'Personenbahnhof · Ww und Wo' },
  build,
};
