import type {
  Distribution,
  ImportService,
  Lot,
  RegionDefinition,
} from '../levels/regions/definition';
import { defaultRegion } from '../levels/regions';
import { location, travelSeconds } from '../levels/regions/network';
export { COAL_THRESHOLD } from '../levels/regions/falkenried/freight';
import type { DistrictTrain } from '../shared/district-freight';
import type { Commodity } from '../shared/types';
import { locomotiveClass } from './locomotive-classes';
import { cargoSpec, wagonClasses, wagonSpec } from './wagon-classes';
import { COUPLER_GAP } from './track';

type Demand = Map<Commodity, number>;
export function freightSeconds(
  from: string,
  to: string,
  speed: number,
  r = defaultRegion(),
) {
  return travelSeconds(r, from, to, speed);
}
function route(r: RegionDefinition, path: string[], start: number) {
  let time = start;
  return path.map((station, i) => {
    if (i)
      time += travelSeconds(
        r,
        path[i - 1],
        station,
        r.distribution.importSpeed,
      );
    return { station, name: location(r, station).name, time };
  });
}
function wagon(lot: Lot, i: number, left: number) {
  const [commodity, key, , , cabKey] = lot;
  const cab = !!cabKey && i % 3 !== 2;
  const type = wagonClasses.find((w) => w.key === (cab ? cabKey : key))!;
  const { mark, model } = type;
  const { length, brakeCab } = wagonSpec(model, type.cab === 'optional');
  const amount = Math.min(
    left,
    cargoSpec(model, commodity)!.amount,
    type.capacity,
  );
  return { mark, model, brakeCab, length, amount, commodity };
}

function assemble(
  train: DistrictTrain,
  demand: Demand,
  lot: Lot,
  d: Distribution,
) {
  const [commodity, , count, limit = Infinity] = lot;
  let left = Math.min(demand.get(commodity) ?? 0, limit);
  if (left < (d.minimum[commodity] ?? 0)) return;
  for (let i = 0; i < count && left > 0; i++) {
    const car = wagon(lot, i, left);
    const { length, amount } = car;
    if (
      train.length + length + COUPLER_GAP > d.maxLength ||
      train.wagons.length >= d.maxWagons
    )
      return;
    const id = [
      train.number,
      train.calls[0].time,
      train.wagons.length + 1,
    ].join('-');
    train.wagons.push({ id, ...car });
    train.length += length + COUPLER_GAP;
    demand.set(commodity, demand.get(commodity)! - amount);
    left -= amount;
  }
}

function formation(
  r: RegionDefinition,
  service: ImportService,
  start: number,
  demand: Demand,
) {
  const { engine, number, lots, path, offset } = service;
  const pwg = wagonClasses.find((w) => w.key === 'pwg')!;
  const train: DistrictTrain = {
    number,
    engine,
    calls: route(r, path, start + offset),
    wagons: [],
    length: locomotiveClass(engine)!.length + COUPLER_GAP + pwg.length,
  };
  for (const lot of lots) assemble(train, demand, lot, r.distribution);
  return train;
}
export function districtFormations(
  orders: Demand,
  start: number,
  r = defaultRegion(),
  unavailable: number[] = [],
) {
  const demand = new Map(orders);
  const trains: DistrictTrain[] = [];
  for (const service of r.distribution.imports) {
    if (unavailable.includes(service.number)) continue;
    const threshold = service.threshold;
    if (threshold && (demand.get(threshold[0]) ?? 0) < threshold[1]) continue;
    const train = formation(r, service, start, demand);
    if (train.wagons.length) trains.push(train);
  }
  return { trains, coal: demand.get('Kohle') ?? 0 };
}
