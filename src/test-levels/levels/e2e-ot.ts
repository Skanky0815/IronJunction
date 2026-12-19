import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';

function otWagon(i: number) {
  const ot = wagonClasses.find((c) => c.key === 'ot')!;
  return {
    ...wagonVehicle(ot, {
      id: 'ot-' + i,
      number: 'Saarbrücken ' + (58159 + i),
      owner: 'Testebene',
    }),
    ...(i === 2 ? { cargo: 'Schotter', load: ot.capacity } : {}),
    facing: i === 3 ? (-1 as const) : (1 as const),
  };
}

export function otLevel() {
  const locomotive = falkenriedFleet()['lok-01'];
  const cars = [1, 2, 3].map(otWagon);
  return levelState(
    curvedSiding(40, Math.PI / 3),
    [locomotive, ...cars],
    [
      parked('ot-gerade', [cars[0].id], 'bogen', 32, 'Ot · Einzelwagen'),
      parked(
        'ot-kurve',
        [locomotive.id, cars[1].id, cars[2].id],
        'bogen',
        120,
        'T 3 · zwei Ot in Gegenorientierung',
      ),
    ],
  );
}

const level: TestLevel = {
  id: 'ot',
  title: { name: 'Testebene', kind: 'Ot · Selbstentladewagen' },
  build: otLevel,
};

export const levels = (): TestLevel[] => [level, { ...level, id: 'e2e-ot' }];
