import { a8Anchors, placedA8, a8Plates } from '../rendering/a8-model';

import { Container } from '../rendering/scene';
import { omkLayer, omkPalette } from '../rendering/omk-paint';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { labVehicle } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawWagonPoints } from './asset-lab-fischwagen';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawLabA8(view: LabView, a: LabAsset, state: LabState) {
  if (restoreNature(view, a)) return;
  const v = labVehicle(a.kind),
    side = a.kind.endsWith(':side');
  const object = new Container({ label: 'vehicle:v' });
  object.position.set(a.x, a.y);
  object.addChild(comparisonTrack(a.angle, side, v.length / 2 + 0.5));
  const draw = () => {
    object.addChild(
      omkLayer(
        placedA8(v.brakeCab, a.angle, a.kind.endsWith(':open')),
        omkPalette({ ...view.coalMaterials, ...view.platformMaterials }),
        side,
      ),
    );
    wagonLegends(object, a.angle, side, a8Plates(v)).mount();
  };
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  if (side) draw();
  else gpuScope(draw);
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}
export function drawA8Anchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected === a.id)
    drawWagonPoints(
      view,
      a,
      a8Anchors(labVehicle(a.kind).brakeCab, a.kind.endsWith(':open')),
      a.kind.endsWith(':side'),
    );
}
