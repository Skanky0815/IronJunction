import { bavarianCoaches, type BayVariant } from '../../shared/bay-express';
import type { Vehicle } from '../../shared/types';
import { levelState, type TestLevel } from '../kit';
import { level as s36 } from './e2e-s36-schnellzug';

function coach(
  template: Vehicle,
  key: BayVariant,
  facing: Vehicle['facing'],
): Vehicle {
  const { model, length, number } = bavarianCoaches[key];
  return {
    ...template,
    id: key,
    number: 'AB4ü ' + number,
    model,
    length,
    administration: 'bayern',
    facing,
  };
}

function build() {
  const base = s36.build();
  const train = base.consists[0];
  const stock = train.vehicleIds.map((id) => base.vehicles[id]);
  const template = stock.find((v) => v.model.startsWith('AB4ü'))!;
  const vehicles = [
    stock[0],
    stock[1],
    coach(template, 'bay01', 1),
    coach(template, 'bay08', -1),
  ];
  const state = levelState(base.network, vehicles, [
    { ...train, head: 218, vehicleIds: vehicles.map((v) => v.id) },
  ]);
  state.paused = true;
  return state;
}

export const level: TestLevel = {
  id: 'e2e-bay-schnellzug',
  title: { name: 'Testebene', kind: 'S 3/6 · AB4ü Bay 01 und Bay 08' },
  build,
};
