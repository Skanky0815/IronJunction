import { workNumber, workVariants } from '../../shared/work-wagon-variants';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';

function workWagon(cargo: string, i: number) {
  const variant = workVariants[[1, 1, 0, 2][i]];
  const spec = wagonClasses.find((c) => c.key === variant.key)!;
  const administration = (['bayern', 'baden', 'preussen', 'sachsen'] as const)[
    i
  ];
  return {
    ...wagonVehicle(spec, {
      id: 'x-' + i,
      number: workNumber(administration, i === 1 ? '3129' : variant.number),
      owner: 'Testebene',
      administration,
    }),
    cargo,
    load: [0, 5, 10, 10][i],
    facing: i % 2 ? (-1 as const) : (1 as const),
  };
}

export function workLevel() {
  const loco = falkenriedFleet()['lok-01'];
  const cars = ['Leer', 'Schotter', 'Schwellen', 'Bahnmaterial'].map(workWagon);
  return levelState(
    curvedSiding(40, Math.PI / 3),
    [loco, ...cars],
    [
      parked('x-leer', ['x-0'], 'bogen', 32, 'X · leer'),
      parked('x-teil', ['x-1'], 'bogen', 48, 'X · Schotter'),
      parked(
        'x-kurve',
        [loco.id, 'x-2', 'x-3'],
        'bogen',
        120,
        'T 3 · Schwellen und Schienen',
      ),
    ],
  );
}
export const levels = (): TestLevel[] => [
  {
    id: 'arbeitswagen',
    title: { name: 'Testebene', kind: 'X · Arbeitswagen' },
    build: workLevel,
  },
];
