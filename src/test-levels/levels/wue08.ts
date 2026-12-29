import { previewCity } from '../../review/city-comparison';
import {
  americanCars,
  swabianModels,
  newSwabianCars,
  olderSwabianCars,
} from '../../shared/bay-local-spec';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import {
  levelNetwork,
  levelState,
  parked,
  straight,
  type TestLevel,
} from '../kit';
export const level: TestLevel = {
  id: 'wue08',
  title: {
    name: 'Württembergische Zweiachser',
    kind: 'T 9 · Ci wü 05 · Di wü 08',
  },
  build: () => scene(consist(false), 'T 9 mit Ci und Di'),
};
export const levels = (): TestLevel[] => [
  {
    id: 'wue99',
    title: {
      name: 'Württembergische Vierachser',
      kind: 'T 9 · GEP 13 · BC 39 · C4 72',
    },
    build: () => scene(consist(false, true), 'T 9 mit GEP 13, BC 39 und C4 72'),
  },
  {
    id: 'wue-alt',
    title: {
      name: 'Württembergische Doppelfensterwagen',
      kind: 'T 9 · E und E4',
    },
    build: () => scene(consist(true), 'T 9 mit E und E4'),
  },
];
function scene(cars: ReturnType<typeof consist>, name: string) {
  const length = Math.max(54, cars.reduce((sum, c) => sum + c.length, 0) + 10);
  const start = { x: 0, y: 0 },
    end = { x: length, y: 0 };
  const net = levelNetwork({ start, end }, [
    {
      id: 'probe',
      name: 'Abnahmegleis',
      from: 'start',
      to: 'end',
      shuntOnly: true,
      segments: straight(start, end),
    },
  ]);

  const train = parked(
    'wuerttemberg',
    cars.map((c) => c.id),
    'probe',
    (length + cars.reduce((n, c) => n + c.length, 0)) / 2,
    name,
  );
  const state = levelState(net, cars, [train]);
  state.paused = true;
  return state;
}
function consist(older: boolean, four = false) {
  return [
    previewCity('t9w'),
    ...Object.entries(
      four
        ? { wueGep: swabianModels.wueGep, ...americanCars }
        : older
          ? olderSwabianCars
          : newSwabianCars,
    ).map(([id, c]) => {
      const spec = wagonClasses.find((w) => w.key === id)!;
      const number = spec.mark + ' ' + c.number;
      return {
        ...wagonVehicle(spec, { id, number, owner: 'K.W.St.E.' }),
        kind: loadKind(spec),
      };
    }),
  ];
}
