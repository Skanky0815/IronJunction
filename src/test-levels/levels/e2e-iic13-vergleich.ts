import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';
function wagon(key: string, id: string, number: string, facing: 1 | -1) {
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    { id, number, owner: 'Testebene' },
    { brakeCab: true, livery: 'standard', weathering: 0 },
  );
  v.facing = facing;
  return v;
}
function build() {
  const vehicles = [
    falkenriedFleet()['lok-01'],
    wagon('iic13', 'iic13-vor', 'Breslau 11190', 1),
    wagon('g', 'g-cab', 'Berlin 11451', 1),
    wagon('iic13', 'iic13-rueck', 'Breslau 11191', -1),
    wagon('gmlcab', 'gml-cab', 'Erfurt 8751', -1),
  ];
  return levelState(curvedSiding(130, Math.PI / 3), vehicles, [
    parked(
      'iic13-vergleich',
      vehicles.map((v) => v.id),
      'bogen',
      160,
      'II c 13 · beide Richtungen neben G und Gml, Gerade in den Bogen',
    ),
  ]);
}
export const level: TestLevel = {
  id: 'e2e-iic13-vergleich',
  title: {
    name: 'Testebene',
    kind: 'II c 13 · dreiachsiger G-Wagen auf dem Gleis',
  },
  build,
};
