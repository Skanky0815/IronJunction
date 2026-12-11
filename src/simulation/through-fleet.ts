import { finishedWagon } from './finished-vehicles';
import { standardVariant, variantHash } from './vehicle-variants';
import { dayOf } from './service-day';
import type { ThroughServiceId, Vehicle } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';

export type Car = {
  mark: string;
  key?: string;
  cargo: string;
  load: number;
  brakeCab?: boolean;
  facing?: Vehicle['facing'];
};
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
      { mark: 'Pw4', cargo: 'Gepäck', load: 2, facing: -1 },
      { mark: 'CC', ...reisende(6) },
      { mark: 'ABC4', ...reisende(5) },
      { mark: 'CC', ...reisende(6), facing: -1 },
      { mark: 'CC', ...reisende(6) },
      { mark: 'PwPost', cargo: 'Post', load: 2 },
    ],
  },
  rapid: {
    prefix: 'szugwagen',
    owner: 'Schnellzugdienst',
    serial: 41300,
    cars: [
      { mark: 'Pw4ü', cargo: 'Gepäck', load: 2, facing: -1 },
      { mark: 'C4ü', ...reisende(5) },
      { mark: 'BC4ü', ...reisende(4), facing: 1 },
      { mark: 'AB4ü', ...reisende(3), facing: -1 },
      { mark: 'BC4ü', ...reisende(4), facing: -1 },
      { mark: 'C4ü', ...reisende(5) },
    ],
  },
  special: {
    prefix: 'sonderzugwagen',
    owner: 'Militärverwaltung',
    serial: 71400,
    cars: [
      { mark: 'Pw3', cargo: 'Gepäck', load: 2 },
      { mark: 'C3', key: 'c3', ...reisende(4) },
      { mark: 'C3', key: 'c3', ...reisende(4), facing: -1 },
      { mark: 'ABC4', key: 'abc4', ...reisende(3) },
      { mark: 'Gnfwl', cargo: 'Pferde', load: 5, facing: 1 },
      { mark: 'Gnfwl', cargo: 'Pferde', load: 5, facing: -1 },
      { mark: 'G', cargo: 'Munition', load: 6, brakeCab: true },
      { mark: 'Sml (Ru)', cargo: 'Geschütz', load: 3, brakeCab: true },
      { mark: 'Sml (Ru)', cargo: 'Geschütz verdeckt', load: 3 },
      { mark: 'Sml (Ru)', cargo: 'Geschütz', load: 3, facing: -1 },
      { mark: 'Sml (Ru)', cargo: 'Geschütz verdeckt', load: 3 },
      { mark: 'Sml (Ru)', cargo: 'Geschütz', load: 3, brakeCab: true },
    ],
  },
  goods: {
    prefix: 'dg-wagen',
    owner: 'Durchgangsgüterverkehr',
    serial: 61300,
    cars: [
      { mark: 'Pwg', cargo: 'Leer', load: 0 },
      { mark: 'G', cargo: 'Stückgut', load: 10, brakeCab: true },
      { mark: 'G', cargo: 'Stückgut', load: 8 },
      { mark: 'Ommk', cargo: 'Kohle', load: 20, brakeCab: true },
      { mark: 'Otmmk', cargo: 'Kohle', load: 18 },
      { mark: 'Sml (Ru)', cargo: 'Rundholz', load: 14 },
      { mark: 'G', cargo: 'Schnittholz', load: 12, brakeCab: true },
      { mark: 'Omk', cargo: 'Schotter', load: 15 },
      { mark: 'Omk', cargo: 'Rüben', load: 12, brakeCab: true },
      { mark: 'G', cargo: 'Getreide', load: 12 },
      { mark: 'Sml (Ru)', cargo: 'Schnittholz', load: 14, brakeCab: true },
      { mark: 'Ommk', cargo: 'Kohle', load: 20 },
      { mark: 'G', cargo: 'Stückgut', load: 9, brakeCab: true },
      { mark: 'Otmmk', cargo: 'Schotter', load: 18 },
      { mark: 'G', cargo: 'Schnittholz', load: 12 },
      { mark: 'Omk', cargo: 'Rüben', load: 12 },
      { mark: 'Ommk', cargo: 'Kohle', load: 20 },
      { mark: 'G', cargo: 'Stückgut', load: 11 },
      { mark: 'Omk', cargo: 'Kohle', load: 15, brakeCab: true },
      { mark: 'Omk', cargo: 'Schotter', load: 15 },
    ],
  },
};

export function throughWagonIds(service: ThroughServiceId) {
  const t = throughTrains[service];
  return t.cars.map((_, i) => `${t.prefix}-${i + 1}`);
}

const DRAFTS = 12;

export function throughDrafts(
  service: ThroughServiceId,
  seed: number,
  time: number,
) {
  const [lead, ...rest] = throughWagonIds(service);
  const day = dayOf(time);
  if (service !== 'goods') return [[lead, ...rest]];
  const shuffled = Array.from({ length: DRAFTS }, (_, attempt) => {
    const roll = (id: string) =>
      variantHash(`dg-${day}-${attempt}-${id}`, seed, 'reihung');
    return [lead, ...rest.toSorted((a, b) => roll(a) - roll(b))];
  });
  return day === 0
    ? [[lead, ...rest], ...shuffled]
    : [...shuffled, [lead, ...rest]];
}

export function sameWagons(ids: string[], service: ThroughServiceId) {
  const expected = throughWagonIds(service);
  if (service !== 'goods')
    return JSON.stringify(ids) === JSON.stringify(expected);
  return (
    ids[0] === expected[0] &&
    JSON.stringify([...ids].sort()) === JSON.stringify([...expected].sort())
  );
}

function throughCar(t: ThroughTrain, car: Car, i: number): Vehicle {
  const c = wagonClasses.find((c) =>
    car.key ? c.key === car.key : c.mark === car.mark,
  );
  if (!c || !finishedWagon(c))
    throw Error(`Kein fertiges Modell für ${car.mark}.`);
  const v = wagonVehicle(
    c,
    {
      id: `${t.prefix}-${i + 1}`,
      number: `${c.mark} ${t.serial + i + 1}`,
      owner: t.owner,
    },
    car.brakeCab === undefined
      ? undefined
      : { ...standardVariant, brakeCab: car.brakeCab },
  );
  return {
    ...v,
    facing: car.facing ?? (['Pwg', 'Pw3'].includes(car.mark) ? -1 : v.facing),
    cargo: car.cargo,
    load: car.load,
    capacity: Math.max(v.capacity, car.load),
    destination: 'Durchfahrt',
  };
}

export function throughFleet(
  service: ThroughServiceId,
  cars = throughTrains[service].cars,
) {
  const t = throughTrains[service];
  return Object.fromEntries(
    cars.map((car, i) => {
      const v = throughCar(t, car, i);
      return [v.id, v];
    }),
  ) as Record<string, Vehicle>;
}
