import { otAnchors, placedOt, otPlates } from '../rendering/ot-model';
import { otPalette } from '../rendering/world-view-ot';

import { Container } from '../rendering/scene';
import { omkLayer } from '../rendering/omk-paint';
import { wagonLegends } from '../rendering/goods-wagon-lettering';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { labVehicle } from './asset-lab-catalogue';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { drawWagonPoints } from './asset-lab-fischwagen';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawLabOt(view: LabView, a: LabAsset, state: LabState) {
  if (restoreNature(view, a)) return;
  const v = labVehicle(a.kind),
    side = a.kind.endsWith(':side');
  const object = new Container({ label: 'vehicle:ot' });
  object.position.set(a.x, a.y);
  object.addChild(comparisonTrack(a.angle, side, v.length / 2 + 0.5));
  const draw = () => {
    object.addChild(
      omkLayer(
        placedOt(v, a.angle, a.kind.endsWith(':open') ? 1 : 0),
        otPalette({ ...view.coalMaterials, ...view.platformMaterials }),
        side,
      ),
    );
    wagonLegends(object, a.angle, side, otPlates(v)).mount();
  };
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  if (side) draw();
  else gpuScope(draw);
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  retainNature(view, a, object);
}
export function drawOtAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected === a.id)
    drawWagonPoints(
      view,
      a,
      otAnchors(labVehicle(a.kind)),
      a.kind.endsWith(':side'),
    );
}
