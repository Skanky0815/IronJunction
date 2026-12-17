import { updateFlatWagonMotion } from '../rendering/flat-wagon-motion';
import { flatWagonPreviewMotion } from './asset-lab-flat-wagon-preview';
import { Container } from '../rendering/scene';
import { createFlatWagon } from '../rendering/flat-wagon-drawing';
import type {
  FlatWagonLoad,
  FlatWagonVariant,
} from '../rendering/flat-wagon-spec';
import { flatWagonSpec } from '../rendering/flat-wagon-spec';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function flatWagonView(a: LabAsset) {
  const [v, mode] = definition(a.kind).object!.variant.split(':');
  return {
    variant: v as FlatWagonVariant,
    mode,
    side: ['side', 'opposite', 'front', 'rear'].includes(mode),
    angle: a.angle,
    load: (['boards', 'boards-low', 'steel', 'logs', 'logs-low'].includes(mode)
      ? mode
      : 'empty') as FlatWagonLoad,
  };
}
export function drawLabFlatWagon(view: LabView, a: LabAsset, state: LabState) {
  if (!restoreNature(view, a)) buildFlatWagon(view, a);
  updateFlatWagonMotion(
    view.hits.get(a.id)!.children[1] as Container,
    flatWagonPreviewMotion(a, state),
  );
}
function buildFlatWagon(view: LabView, a: LabAsset) {
  const p = flatWagonView(a),
    car = new Container({ label: 'vehicle:flat:' + p.variant });
  car.position.set(a.x, a.y);
  car.addChild(
    comparisonTrack(
      p.angle,
      p.side,
      ['front', 'rear'].includes(p.mode)
        ? 1.7
        : flatWagonSpec(p.variant).length / 2 + 0.5,
    ),
    createFlatWagon(
      p.variant,
      p.load,
      { ...view.coalMaterials, ...view.platformMaterials },
      p.angle,
      p.side,
    ),
  );
  view.cars.addChild(car);
  view.hits.set(a.id, car);
  retainNature(view, a, car);
}
