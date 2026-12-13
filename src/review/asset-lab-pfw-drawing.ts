import { Container } from '../rendering/scene';
import { createPfw, updatePfw } from '../rendering/pfw-drawing';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { pfwMotion } from './asset-lab-pfw-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function pfwView(a: LabAsset) {
  const mode = definition(a.kind).object!.variant;
  return {
    mode,
    side: ['side', 'opposite', 'front', 'rear'].includes(mode),
    loaded: false,
  };
}
export function drawLabPfw(view: LabView, a: LabAsset, state: LabState) {
  const motion = pfwMotion(a, state),
    p = pfwView(a);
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
      createPfw(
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
  updatePfw(view.hits.get(a.id)!.children[1] as Container, motion);
}
