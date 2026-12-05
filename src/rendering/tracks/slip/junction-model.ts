import { dwwModel } from './dww-model';
import { slipModel } from './slip-profiles';
import type { JunctionModel } from './slip-profiles';
import type { SlipVariant } from './slip-routes';
import { slipTimbers } from './slip-sleepers';
import { dwwTimbers } from './dww-sleepers';

const models = new Map<SlipVariant, JunctionModel>();

export function junctionModel(variant: SlipVariant): JunctionModel {
  if (!models.has(variant))
    models.set(variant, variant === 'dww' ? dwwModel() : slipModel(variant));
  return models.get(variant)!;
}

export const junctionTimbers = (model: JunctionModel) =>
  model.variant === 'dww' ? dwwTimbers(model) : slipTimbers(model.routes);
