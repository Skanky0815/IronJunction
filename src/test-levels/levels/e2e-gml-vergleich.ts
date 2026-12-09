import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';
function wagon(gml: boolean, cab: boolean) {
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === (gml ? (cab ? 'gmlcab' : 'gml') : 'g'))!,
    {
      id: (gml ? 'gml-' : 'g-') + (cab ? 'cab' : 'plain'),
      number: gml ? 'Erfurt 8835' : 'Berlin 11451',
      owner: 'Testebene',
    },
    { brakeCab: cab, livery: 'standard', weathering: 0 },
  );
  v.facing = cab ? -1 : 1;
  return v;
}
function build() {
  const vehicles = [
    falkenriedFleet()['lok-01'],
    wagon(false, false),
    wagon(true, false),
    wagon(false, true),
    wagon(true, true),
  ];
  return levelState(curvedSiding(130, Math.PI / 3), vehicles, [
    parked(
      'gml-vergleich',
      vehicles.map((v) => v.id),
      'bogen',
      160,
      'G und Gml · Größenvergleich, Gerade in den Bogen',
    ),
  ]);
}
export const level: TestLevel = {
  id: 'e2e-gml-vergleich',
  title: {
    name: 'Testebene',
    kind: 'G und Gml · beide Varianten auf dem Gleis',
  },
  build,
};
