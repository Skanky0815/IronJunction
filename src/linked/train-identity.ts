import type { LinkedTrain } from '../shared/linked-types';

type Formation = Omit<LinkedTrain, 'seconds'>;
function identity({ train, vehicles, cargo }: Formation) {
  return JSON.stringify([
    train.category,
    train.number,
    vehicles.map((v) => [
      v.id,
      v.kind,
      v.model,
      v.number,
      v.length,
      v.capacity,
      v.load,
    ]),
    cargo.map((c) => [c.vehicleId, c.commodity, c.amount]),
  ]);
}

export function sameTrain(a: Formation, b: Formation) {
  return identity(a) === identity(b);
}
