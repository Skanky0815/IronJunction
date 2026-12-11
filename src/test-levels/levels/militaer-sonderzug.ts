import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { standardVariant } from '../../simulation/vehicle-variants';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { curvedSiding, falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';
import type { Vehicle } from '../../shared/types';

type Car = {
  key: string;
  cargo: string;
  load: number;
  facing?: Vehicle['facing'];
  brakeCab?: boolean;
};

const CARS: Car[] = [
  { key: 'pw3', cargo: 'Gepäck', load: 2, facing: -1 },
  { key: 'c3', cargo: 'Reisende', load: 4 },
  { key: 'c3', cargo: 'Reisende', load: 4, facing: -1 },
  { key: 'abc4', cargo: 'Reisende', load: 3 },
  { key: 'pfw', cargo: 'Pferde', load: 5, facing: 1 },
  { key: 'pfw', cargo: 'Pferde', load: 5, facing: -1 },
  { key: 'g', cargo: 'Munition', load: 6, brakeCab: true },
  { key: 'smlru', cargo: 'Geschütz', load: 3, brakeCab: true },
  { key: 'smlru', cargo: 'Geschütz verdeckt', load: 3 },
  { key: 'smlru', cargo: 'Geschütz', load: 3, facing: -1 },
  { key: 'smlru', cargo: 'Geschütz verdeckt', load: 3 },
  { key: 'smlru', cargo: 'Geschütz', load: 3, brakeCab: true },
];

function car(c: Car, i: number) {
  const k = wagonClasses.find((w) => w.key === c.key)!;
  const v = wagonVehicle(
    k,
    {
      id: `sonderzug-${i + 1}`,
      number: `${k.mark} ${71401 + i}`,
      owner: 'Testebene',
    },
    c.brakeCab === undefined
      ? undefined
      : { ...standardVariant, brakeCab: c.brakeCab },
  );
  return {
    ...v,
    facing: c.facing ?? v.facing,
    cargo: c.cargo,
    load: c.load,
    capacity: Math.max(v.capacity, c.load),
  };
}

function build() {
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.special);
  const vehicles = [locomotive, ...CARS.map(car)];
  const length = vehicles.reduce((sum, v) => sum + v.length, 0);
  return levelState(curvedSiding(200, Math.PI / 3), vehicles, [
    parked(
      'sonderzug',
      vehicles.map((v) => v.id),
      'bogen',
      Math.round(length + 140),
      'Militärsonderzug · G 8.1, Pw3, C3, C3, ABC4, 2 Gnfwl, G, 5 Sml',
    ),
  ]);
}

export const level: TestLevel = {
  id: 'militaer-sonderzug',
  title: { name: 'Testebene', kind: 'Militärsonderzug' },
  build,
};
