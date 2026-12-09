import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { curvedSiding, falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';
function coach(key: string, index: number) {
  const c = wagonClasses.find((c) => c.key === key)!;
  const v = wagonVehicle(c, {
    id: `pw4-coach-${index}`,
    number: `Hannover ${2580 + index}`,
    owner: 'Testebene',
  });
  v.facing = index % 2 ? -1 : 1;
  v.load = key.startsWith('pw4') ? 3 : 6;
  v.cargo = key.startsWith('pw4') ? 'Gepäck' : 'Reisende';
  return v;
}
function build() {
  const locomotive = serviceLocomotive(
    falkenriedFleet(),
    serviceLines.passenger,
  );
  const vehicles = [
    locomotive,
    coach('pw4u', 5),
    coach('c4u', 1),
    coach('bc4u', 2),
    coach('pw4', 6),
    coach('ab4u', 3),
    coach('c4u', 4),
  ];
  return levelState(curvedSiding(160, Math.PI / 3), vehicles, [
    parked(
      'pw4-kurvenzug',
      vehicles.map((v) => v.id),
      'bogen',
      224,
      'Pw4ü mit und ohne Faltenbalg · Gerade in den Bogen',
    ),
  ]);
}
export const level: TestLevel = {
  id: 'e2e-pw4-kurve',
  title: {
    name: 'Testebene',
    kind: 'Pw4ü-Varianten mit Durchgangswagen im Bogen',
  },
  build,
};
