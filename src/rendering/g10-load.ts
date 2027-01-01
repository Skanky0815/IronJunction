import type { Vehicle } from '../shared/types';
import { a2Variant } from '../shared/a2';
import { cargoSpec } from '../simulation/wagon-classes';
import type { G10Load } from './g10-model';
import { coveredLoad } from './covered-cargo';

export function g10Load(v: Vehicle): G10Load {
  if (v.cargo === 'Stückgut' && v.load > 0 && a2Variant(v.administration)) {
    const limit = cargoSpec(v.model, v.cargo)?.amount;
    if (limit && v.load < limit - 1e-7) return 'partialCrates';
  }
  return coveredLoad(v);
}
