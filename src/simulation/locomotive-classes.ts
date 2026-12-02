import type { Vehicle } from '../shared/types';
import type { TrainCategory } from './train-categories';

export type LocomotiveClass = {
  model: string;
  short: string;
  name: string;
  tender: boolean;
  categories: TrainCategory[];
  length: number;
  weight: number;
  power: number;
  tractiveEffort: number;
  maxSpeed: number;
  fuel: number;
  water: number;
};

export const locomotiveClasses: LocomotiveClass[] = [
  {
    model: 'Preußische T 3',
    short: 'T 3',
    name: 'Tenderlok T 3',
    tender: false,
    categories: ['Lz'],
    length: 8.591,
    weight: 32,
    power: 213,
    tractiveEffort: 70,
    maxSpeed: 40,
    fuel: 1000,
    water: 4000,
  },
  {
    model: 'Preußische G 8.1',
    short: 'G 8.1',
    name: 'Schlepptenderlok G 8.1',
    tender: true,
    categories: ['Dg', 'Ng', 'Üb', 'Lz'],
    length: 18.29,
    weight: 113,
    power: 927,
    tractiveEffort: 183,
    maxSpeed: 55,
    fuel: 7000,
    water: 16500,
  },
  {
    model: 'Preußische T 11',
    short: 'T 11',
    name: 'Tenderlok T 11',
    tender: false,
    categories: ['P', 'Ng', 'Üb', 'Lz'],
    length: 11.19,
    weight: 62.6,
    power: 500,
    tractiveEffort: 110,
    maxSpeed: 80,
    fuel: 2500,
    water: 7400,
  },
];

export function locomotiveClass(model: string) {
  return locomotiveClasses.find((c) => c.model === model) ?? null;
}

export function locomotiveShort(vehicle: Pick<Vehicle, 'model'>) {
  return locomotiveClass(vehicle.model)?.short ?? vehicle.model;
}

export function locomotiveAllowed(
  vehicle: Pick<Vehicle, 'kind' | 'model'> | undefined,
  category: TrainCategory,
) {
  return (
    vehicle?.kind === 'locomotive' &&
    !!locomotiveClass(vehicle.model)?.categories.includes(category)
  );
}

export function replenish(vehicle: Vehicle) {
  const c = locomotiveClass(vehicle.model);
  if (!c) return;
  vehicle.fuel = c.fuel;
  vehicle.water = c.water;
}
