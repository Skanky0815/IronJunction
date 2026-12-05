import { dwwModel } from './dww-model';
import { slipModel } from './slip-profiles';
import type { JunctionModel } from './slip-profiles';
import type { SlipVariant } from './slip-routes';

const models = new Map<SlipVariant, JunctionModel>();

export function junctionModel(variant: SlipVariant): JunctionModel {
  if (!models.has(variant))
    models.set(variant, variant === 'dww' ? dwwModel() : slipModel(variant));
  return models.get(variant)!;
}
