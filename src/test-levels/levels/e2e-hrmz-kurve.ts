import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { curvedSiding, falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';
function wagon(i: number) {
  const cab = i % 2 === 0;
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === (cab ? 'hhcab' : 'hh'))!,
    {
      id: `hrmz-${i}`,
      number: `Essen ${51201 + i}`,
      owner: 'Testebene',
    },
    { brakeCab: cab, livery: 'standard', weathering: 0 },
  );
  v.facing = 1;
  v.load = v.capacity;
  v.cargo = 'Rundholz';
  return v;
}
function build() {
  const vehicles = [
    falkenriedFleet()['lok-01'],
    ...Array.from({ length: 6 }, (_, i) => wagon(i)),
  ];
  return levelState(curvedSiding(80, Math.PI / 3), vehicles, [
    parked(
      'hrmz-zug',
      vehicles.map((v) => v.id),
      'bogen',
      164,
      'Hrmz · sechs Langholzpaare von der Geraden in den Bogen',
    ),
  ]);
}
export const level: TestLevel = {
  id: 'e2e-hrmz-kurve',
  title: {
    name: 'Testebene',
    kind: 'Hrmz · Langholzpaare mit und ohne Bremserhaus',
  },
  build,
};
