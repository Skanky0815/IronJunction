import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { applyCommand } from '../../simulation/engine';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';
function wagon(i: number) {
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === 'ssml')!,
    { id: 'ssml-' + i, owner: 'Testebene', number: 'Magdeburg ' + (88091 + i) },
  );
  v.facing = i % 2 ? -1 : 1;
  v.cargo = 'Schnittholz';
  v.load = i % 3 ? 30 : 0;
  return v;
}
function build() {
  const vehicles = [
    falkenriedFleet()['lok-01'],
    ...Array.from({ length: 8 }, (_, i) => wagon(i)),
  ];
  const s = levelState(curvedSiding(130, Math.PI / 3), vehicles, [
    parked(
      'ssml-zug',
      vehicles.map((v) => v.id),
      'bogen',
      210,
      'SSml · Gerade in den Bogen',
    ),
  ]);
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'ssml-zug',
    edgeId: 'bogen',
    distance: 255,
  });
  return s;
}
export const level: TestLevel = {
  id: 'e2e-ssml-kurve',
  title: {
    name: 'Testebene',
    kind: 'SSml · acht Wagen, leere und beladene, in beiden Orientierungen',
  },
  build,
};
