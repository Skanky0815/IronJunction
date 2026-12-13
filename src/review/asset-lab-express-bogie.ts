import { Container } from '../rendering/scene';
import { createExpressBogie } from '../rendering/express-coach-bogie-study';
import type { ExpressVariant } from '../rendering/express-coach-spec';
import { comparisonTrack } from './asset-lab-g10-drawing';
import type { LabAsset } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
export function labExpressBogie(view: LabView, asset: LabAsset) {
  const [, variant, mode] = asset.kind.split(':');
  const side = mode === 'bogie-side',
    angle = side ? 0 : asset.angle;
  const car = new Container({ label: 'express-bogie-lab' });
  car.addChild(
    comparisonTrack(angle, side, 2.2),
    createExpressBogie(
      variant as ExpressVariant,
      { ...view.coalMaterials, ...view.platformMaterials },
      angle,
      side,
    ),
  );
  return car;
}
