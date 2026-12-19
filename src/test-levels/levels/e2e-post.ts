import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  falkenriedFleet,
  curvedSiding,
  levelState,
  parked,
  type TestLevel,
} from '../kit';

function postalCars() {
  const spec = wagonClasses.find((c) => c.key === 'post')!;
  const cars = ([1, -1, 1, -1] as const).map((facing, i) => ({
    ...wagonVehicle(spec, {
      id: 'post-' + i,
      number: String(1875 + i),
      owner: 'Reichspost',
    }),
    facing,
  }));
  const halle = wagonVehicle(
    wagonClasses.find((c) => c.key === 'post4u')!,
    { id: 'halle-2874', number: '2874', owner: 'Reichspost' },
  );
  cars.push({ ...halle, facing: 1 });
  return cars;
}

export function postLevel() {
  const cars = postalCars();
  const loco = falkenriedFleet()['lok-01'];
  return levelState(
    curvedSiding(40, Math.PI / 3),
    [...cars, loco],
    [
      parked('post-a', ['post-0'], 'bogen', 28, 'Post · einzeln'),
      parked('post-b', ['post-1'], 'bogen', 48, 'Post · gedreht'),
      parked('halle', ['halle-2874'], 'bogen', 81, 'Post4ü · Halle 2874'),
      parked(
        'post-c',
        ['post-3', 'post-2', loco.id],
        'bogen',
        130,
        'Post · Rangierer auf der Bremserhaustreppe',
      ),
    ],
  );
}
export const levels = (): TestLevel[] => [
  {
    id: 'e2e-post',
    title: { name: 'Testebene', kind: 'Post und Post4ü · Reichspost' },
    build: postLevel,
  },
];
