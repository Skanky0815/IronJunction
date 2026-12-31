import { Container } from '../rendering/scene';
import { placedKessel, kesselAnchors } from '../rendering/kessel-model';
import { kesselPlates } from '../rendering/kessel-plate';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { omkLayer, omkPalette } from '../rendering/omk-paint';
import { definition, labVehicle } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawWagonPoints } from './asset-lab-fischwagen';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

const sideView = (a: LabAsset) => definition(a.kind).object?.variant === 'side';

export function drawLabKessel(view: LabView, a: LabAsset) {
  if (restoreNature(view, a)) return;
  const { brakeCab, length, number, model } = labVehicle(a.kind);
  const object = new Container({ label: 'vehicle:kessel' });
  const side = sideView(a);
  object.position.set(a.x, a.y);
  object.addChild(comparisonTrack(a.angle, side, length / 2 + 0.7));
  object.addChild(
    omkLayer(
      placedKessel(brakeCab, a.angle, number, model),
      omkPalette({ ...view.coalMaterials, ...view.platformMaterials }),
      side,
    ),
  );
  wagonLegends(
    object,
    a.angle,
    side,
    kesselPlates(brakeCab, number, model),
  ).mount();
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}

export function drawKesselAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  drawWagonPoints(
    view,
    a,
    kesselAnchors(labVehicle(a.kind).brakeCab),
    sideView(a),
  );
}
