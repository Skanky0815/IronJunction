import type { ThroughServiceId, Vehicle } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';

type Car = { mark: string; cargo: string; load: number };
type ThroughTrain = {
  prefix: string;
  owner: string;
  serial: number;
  cars: Car[];
};

const reisende = (load: number) => ({ cargo: 'Reisende', load });

export const throughTrains: Record<ThroughServiceId, ThroughTrain> = {
  express: {
    prefix: 'schnellzugwagen',
    owner: 'Schnellzugdienst',
    serial: 41200,
    cars: [
      { mark: 'Pw3', cargo: 'Gepäck', load: 2 },
      { mark: 'AB4ü', ...reisende(3) },
      { mark: 'AB4ü', ...reisende(3) },
      { mark: 'CC', ...reisende(5) },
      { mark: 'Post', cargo: 'Post', load: 2 },
    ],
  },
  special: {
    prefix: 'sonderzugwagen',
    owner: 'Militärverwaltung',
    serial: 71400,
    cars: [
      { mark: 'Pwg', cargo: 'Leer', load: 0 },
      { mark: 'CC', ...reisende(6) },
      { mark: 'G', cargo: 'Truppen', load: 4 },
      { mark: 'G', cargo: 'Truppen', load: 4 },
      { mark: 'G', cargo: 'Pferde', load: 5 },
      { mark: 'G', cargo: 'Pferde', load: 5 },
      { mark: 'Sml (Ru)', cargo: 'Feldfahrzeuge', load: 8 },
      { mark: 'Sml (Ru)', cargo: 'Feldfahrzeuge', load: 8 },
    ],
  },
  goods: {
    prefix: 'dg-wagen',
    owner: 'Durchgangsgüterverkehr',
    serial: 61300,
    cars: [
      { mark: 'Pwg', cargo: 'Leer', load: 0 },
      { mark: 'G', cargo: 'Stückgut', load: 10 },
      { mark: 'G', cargo: 'Stückgut', load: 8 },
      { mark: 'Ommk', cargo: 'Kohle', load: 20 },
      { mark: 'Ommk', cargo: 'Kohle', load: 20 },
      { mark: 'Omk', cargo: 'Schotter', load: 15 },
      { mark: 'V', cargo: 'Vieh', load: 6 },
      { mark: 'Kr', cargo: 'Kalk', load: 12 },
    ],
  },
};

export function throughWagonIds(service: ThroughServiceId) {
  const t = throughTrains[service];
  return t.cars.map((_, i) => `${t.prefix}-${i + 1}`);
}

function throughCar(t: ThroughTrain, car: Car, i: number): Vehicle {
  const c = wagonClasses.find((c) => c.mark === car.mark)!;
  const v = wagonVehicle(c, {
    id: `${t.prefix}-${i + 1}`,
    number: `K.P.E.V. ${c.mark} ${t.serial + i + 1}`,
    owner: t.owner,
  });
  return {
    ...v,
    facing: car.mark === 'Pwg' ? -1 : v.facing,
    cargo: car.cargo,
    load: car.load,
    capacity: Math.max(v.capacity, car.load),
    destination: 'Durchfahrt',
  };
}

export function throughFleet(service: ThroughServiceId) {
  const t = throughTrains[service];
  return Object.fromEntries(
    t.cars.map((car, i) => {
      const v = throughCar(t, car, i);
      return [v.id, v];
    }),
  ) as Record<string, Vehicle>;
}
