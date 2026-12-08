import { S9_LENGTH } from '../shared/s9-geometry';
import type { Vehicle } from '../shared/types';
import { serviceLines, serviceLocomotive } from '../simulation/train-services';
import { falkenriedFleet } from './kit';

export function s9Locomotive(): Vehicle {
  return {
    ...serviceLocomotive(falkenriedFleet(), serviceLines.express),
    id: 's9-908',
    model: 'Preußische S 9',
    number: 'S 9 · 908',
    length: S9_LENGTH,
  };
}
