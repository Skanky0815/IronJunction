import { bayCars } from '../../shared/bay-coach-step';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { levelState, type TestLevel } from '../kit';
import { level as s36 } from './e2e-s36-schnellzug';

function coach(key: keyof typeof bayCars, facing: 1 | -1) {
  const spec = wagonClasses.find((c) => c.key === key)!;
  const car = wagonVehicle(spec, {
    id: key,
    number: spec.mark + ' ' + bayCars[key].number,
    owner: 'K.Bay.Sts.B.',
  });
  const load = key === 'bay06' ? 2 : 3;
  return {
    ...car,
    facing,
    load,
    capacity: Math.max(car.capacity, load),
    cargo: key === 'bay06' ? 'Gepäck' : 'Reisende',
    destination: 'Durchfahrt',
  };
}

function build() {
  const base = s36.build();
  const train = base.consists[0];
  const vehicles = [
    base.vehicles[train.vehicleIds[0]],
    coach('bay06', -1),
    coach('bay01', 1),
    coach('bay08', -1),
    coach('bay11', 1),
  ];
  const state = levelState(base.network, vehicles, [
    { ...train, head: 227, vehicleIds: vehicles.map((v) => v.id) },
  ]);
  state.paused = true;
  return state;
}

export const level: TestLevel = {
  id: 'e2e-bay-schnellzug',
  title: {
    name: 'Testebene',
    kind: 'S 3/6 · Pw4ü Bay 06 · AB4ü Bay 01 / 08 · C4ü Bay 11',
  },
  build,
};
