import { level as station } from './e2e-bahnhof';
import { PASSENGER_DWELL } from '../../simulation/passenger';
import { formationWagons } from '../../simulation/passenger-formation';
import type { TestLevel } from '../kit';

export function postalStop() {
  const s = station.build();
  const p = s.passenger!;
  const train = s.consists.find((c) => c.id === p.consistId)!;
  p.formation = {
    name: 'Bahnpost',
    locomotive: s.vehicles[p.locomotiveId].model,
    wagons: ['pw3', 'post', 'post', 'post4u', 'c4u'],
  };
  const cars = formationWagons(s.seed, p.formation);
  cars[1].facing = 1;
  cars[2].facing = -1;
  for (const car of cars) s.vehicles[car.id] = car;
  train.vehicleIds = [p.locomotiveId, ...cars.map((car) => car.id)];
  p.dwellRemaining = PASSENGER_DWELL / 2;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-post-bahnsteig',
  title: { name: 'Bahnhof', kind: 'Postwagen beim Bahnsteighalt' },
  build: postalStop,
};
