import { Container } from '../rendering/scene';
import { createIic13, updateIic13 } from '../rendering/iic13-drawing';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { iic13Motion } from './asset-lab-iic13-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function iic13View(a: LabAsset) {
  const mode = definition(a.kind).object!.variant;
  return {
    mode,
    side: ['side', 'opposite', 'front', 'rear'].includes(mode),
    loaded: mode === 'loaded',
  };
}
export function drawLabIic13(view: LabView, a: LabAsset, state: LabState) {
  const motion = iic13Motion(a, state),
    p = iic13View(a);
  if (!restoreNature(view, a)) {
    const car = new Container();
    car.position.set(a.x, a.y);
    car.addChild(
      comparisonTrack(
        a.angle,
        p.side,
        ['front', 'rear'].includes(p.mode) ? 1.9 : 7,
      ),
    );
    car.addChild(
      createIic13(
        p.loaded,
        { ...view.coalMaterials, ...view.platformMaterials },
        a.angle,
        p.side,
        motion,
      ),
    );
    view.cars.addChild(car);
    view.hits.set(a.id, car);
    retainNature(view, a, car);
  }
  updateIic13(view.hits.get(a.id)!.children[1] as Container, motion);
}
