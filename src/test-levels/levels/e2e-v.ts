import { standardVariant } from '../../simulation/vehicle-variants';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';

function a8Wagon(i: number) {
  const brakeCab = i === 2 || i === 4;
  const v = wagonClasses.find((c) => c.key === (brakeCab ? 'vcab' : 'v'))!;
  return {
    ...wagonVehicle(
      v,
      {
        id: 'v-' + i,
        administration: brakeCab ? 'sachsen' : 'preussen',
        number: (brakeCab ? 'Dresden ' : 'Altona ') + (18240 + i),
        owner: 'Testebene',
      },
      { ...standardVariant, brakeCab },
    ),
    facing: i >= 3 ? (-1 as const) : (1 as const),
  };
}

export function a8Level() {
  const locomotive = falkenriedFleet()['lok-01'];
  const cars = [1, 2, 3, 4].map(a8Wagon);
  return levelState(
    curvedSiding(40, Math.PI / 3),
    [locomotive, ...cars],
    [
      parked('v-gerade', [cars[0].id], 'bogen', 32, 'V · ohne Bremserhaus'),
      parked('v-haus', [cars[3].id], 'bogen', 48, 'V · mit Bremserhaus'),
      parked(
        'v-kurve',
        [locomotive.id, cars[1].id, cars[2].id],
        'bogen',
        120,
        'T 3 · zwei V in Gegenorientierung',
      ),
    ],
  );
}

const level: TestLevel = {
  id: 'v',
  title: { name: 'Testebene', kind: 'V · Verschlagwagen' },
  build: a8Level,
};

export const levels = (): TestLevel[] => [level, { ...level, id: 'e2e-v' }];
