import { Container } from '../rendering/scene';
import { createGml, updateGml } from '../rendering/gml-drawing';
import { definition } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { gmlMotion } from './asset-lab-gml-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function gmlView(a: LabAsset) {
  const [v, mode] = definition(a.kind).object!.variant.split(':');
  return {
    cab: v === 'cab',
    mode,
    side: ['side', 'opposite', 'front', 'rear'].includes(mode),
    loaded: mode === 'boards' ? ('boards' as const) : mode === 'loaded',
  };
}
export function drawLabGml(view: LabView, a: LabAsset, state: LabState) {
  const motion = gmlMotion(a, state),
    p = gmlView(a);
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
      createGml(
        p.cab,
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
  updateGml(view.hits.get(a.id)!.children[1] as Container, motion);
}
