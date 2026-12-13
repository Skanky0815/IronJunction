import { createTownHouse } from '../rendering/town-house-drawing';
import type { Container } from '../rendering/scene';
import type { LabAsset } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
export function drawTownAsset(view: LabView, asset: LabAsset, car: Container) {
  if (!asset.kind.startsWith('town:')) return false;
  const drawing = createTownHouse(
    asset.kind,
    { ...view.coalMaterials, ...view.platformMaterials },
    asset.angle,
    asset.signText,
  );
  car.label = drawing.label;
  car.addChild(drawing);
  return true;
}
