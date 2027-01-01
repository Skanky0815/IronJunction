import { bayTank } from '../shared/bay-tanks';
import { bayTankScene } from './asset-lab-bay-tanks';
import { topfSpec } from '../shared/topf';
import { topfAnchors, topfPlates } from '../rendering/topf-model';
import { topfScene } from './asset-lab-topf';
import { objectPreview } from './asset-lab-preview-model';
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

export function drawLabKessel(view: LabView, a: LabAsset, state: LabState) {
  const preview = objectPreview(state, a);
  const live =
    (a.kind.startsWith('wagon:topf:') || a.kind.startsWith('wagon:bayp:')) &&
    (preview.value === 'empty' || preview.elapsed !== null);
  if (!live && restoreNature(view, a)) return;
  const { brakeCab, length, number, model } = labVehicle(a.kind);
  const t = topfSpec(model),
    tank = bayTank(model);
  const object = new Container({ label: 'vehicle:kessel' });
  const plates = t ? topfPlates(t) : kesselPlates(brakeCab, number, model);
  const side = sideView(a);
  object.position.set(a.x, a.y);
  object.addChild(comparisonTrack(a.angle, side, length / 2 + 0.7));
  object.addChild(
    omkLayer(
      t
        ? topfScene(t, a.angle, preview)
        : tank
          ? bayTankScene(tank, a.angle, preview)
          : placedKessel(brakeCab, a.angle, number, model),
      omkPalette({ ...view.coalMaterials, ...view.platformMaterials }),
      side,
    ),
  );
  wagonLegends(object, a.angle, side, plates).mount();
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  if (!live) retainNature(view, a, object);
}

export function drawKesselAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  const t = topfSpec(labVehicle(a.kind).model);
  drawWagonPoints(
    view,
    a,
    t
      ? topfAnchors(t)
      : kesselAnchors(labVehicle(a.kind).brakeCab, labVehicle(a.kind).model),
    sideView(a),
  );
}
