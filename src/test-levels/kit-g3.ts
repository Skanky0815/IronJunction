import { G3_LENGTH } from '../shared/g3-geometry';
import type { Vehicle } from '../shared/types';
import { replenish } from '../simulation/locomotive-classes';
import { serviceLines, serviceLocomotive } from '../simulation/train-services';
import { falkenriedFleet } from './kit';

export function g3Locomotive(): Vehicle {
  const v: Vehicle = {
    ...serviceLocomotive(falkenriedFleet(), serviceLines.freight),
    id: 'g3-3143',
    model: 'Preußische G 3',
    number: 'G 3 · 3143',
    length: G3_LENGTH,
  };
  replenish(v);
  return v;
}
