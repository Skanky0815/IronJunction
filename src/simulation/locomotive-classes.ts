import { finishedLocomotive } from './finished-vehicles';
import type { Vehicle } from '../shared/types';
import type { TrainCategory } from './train-categories';
import type { LocomotiveRow } from './locomotive-rows';
import { schnellzugRows } from './locomotive-rows-s';
import { personenzugRows } from './locomotive-rows-p';
import { gueterzugRows } from './locomotive-rows-g';
import { tenderRows } from './locomotive-rows-t';
import { serviceClasses } from './locomotive-service';

export type LocomotiveClass = {
  key: string;
  model: string;
  short: string;
  name: string;
  number: string;
  tender: boolean;
  categories: TrainCategory[];
  length: number;
  weight: number;
  power: number;
  tractiveEffort: number | null;
  maxSpeed: number;
  fuel: number;
  water: number;
  sand: number;
  axles: string;
  since: number;
  afterPeriod: boolean;
  built: number | null;
  use: string;
  info: string;
  assumed: string[];
  source: string;
};

function sandCapacity(key: string) {
  const capacities: Record<string, number> = {
    t3: 100,
    t11: 150,
    g8: 300,
    p8: 250,
  };
  return capacities[key] ?? 200;
}

function assumptions(row: LocomotiveRow, estimated: boolean) {
  return [
    ...row.assumed,
    'Sandvorrat (Spielwert)',
    ...(estimated ? ['Anfahrzugkraft'] : []),
  ];
}

function fromRow(row: LocomotiveRow): LocomotiveClass {
  const service = serviceClasses[row.short];
  const estimated = row.tractiveEffort === null && service?.tractiveEffort;
  return {
    key: row.key,
    model: `Preußische ${row.short}`,
    short: row.short,
    name: `${row.tender ? 'Schlepptenderlok' : 'Tenderlok'} ${row.short}`,
    number: `K.P.E.V. ${row.short} · ${row.serial}`,
    tender: row.tender,
    categories: service?.categories ?? [],
    length: row.length,
    weight: row.weight,
    power: row.power,
    tractiveEffort: row.tractiveEffort ?? service?.tractiveEffort ?? null,
    maxSpeed: row.maxSpeed,
    fuel: row.coal * 1000,
    water: row.water * 1000,
    sand: sandCapacity(row.key),
    axles: row.axles,
    since: row.since,
    afterPeriod: row.afterPeriod,
    built: row.built,
    use: row.use,
    info: service?.info ?? row.info,
    assumed: assumptions(row, !!estimated),
    source: row.source,
  };
}

export const locomotiveClasses: LocomotiveClass[] = [
  ...schnellzugRows,
  ...personenzugRows,
  ...gueterzugRows,
  ...tenderRows,
].map(fromRow);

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
  const c =
    vehicle?.kind === 'locomotive' ? locomotiveClass(vehicle.model) : null;
  return !!c && finishedLocomotive(c) && c.categories.includes(category);
}

export function supplyCapacity(vehicle: Pick<Vehicle, 'model'>) {
  const c = locomotiveClass(vehicle.model);
  return { fuel: c?.fuel ?? 0, water: c?.water ?? 0, sand: c?.sand ?? 0 };
}

export function replenish(vehicle: Vehicle) {
  const c = locomotiveClass(vehicle.model);
  if (!c) return;
  vehicle.fuel = c.fuel;
  vehicle.water = c.water;
  vehicle.sand = c.sand;
}

export function classesFor(category: TrainCategory) {
  return locomotiveClasses.filter(
    (c) => finishedLocomotive(c) && c.categories.includes(category),
  );
}

export type LocomotiveGroup = 'S' | 'G' | 'P' | 'T';

export function locomotiveGroup(c: LocomotiveClass): LocomotiveGroup {
  return c.short.charAt(0) as LocomotiveGroup;
}
