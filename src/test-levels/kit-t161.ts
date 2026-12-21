import { T161 } from '../shared/t161-geometry';
import { replenish } from '../simulation/locomotive-classes';
import { sampleFleet } from '../test-levels/sample-fleet';

export function t161Locomotive() {
  const locomotive = {
    ...sampleFleet()['lok-01'],
    id: 't161-8158',
    model: 'Preußische T 16.1',
    number: 'T 16.1 · 8158',
    length: T161.length,
  };
  replenish(locomotive);
  return locomotive;
}
