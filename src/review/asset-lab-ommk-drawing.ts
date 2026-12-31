import { showOmmkAttachments } from './asset-lab-ommk-attachments';
import { updateOmmkMotion } from '../rendering/ommk-motion';
import { ommkPreviewMotion } from './asset-lab-ommk-preview';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { setGpuCamera } from '../rendering/gpu/gpu-model';
import { Container } from '../rendering/scene';
import { createOmmk } from '../rendering/ommk-drawing';
import type { OmmkVariant } from '../rendering/ommk-spec';
import { comparisonTrack } from './asset-lab-g10-drawing';
import { restoreNature, retainNature } from './asset-lab-nature-cache';
import { definition } from './asset-lab-catalogue';
import type { LabAsset, LabState } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';
export function drawLabOmmk(view: LabView, a: LabAsset, state: LabState) {
  setGpuCamera({ scale: state.zoom, tx: view.world.x, ty: view.world.y }, 0);
  if (restoreNature(view, a)) {
    updateLabOmmk(view.hits.get(a.id)!, a, state);
    return;
  }
  const object = createLabOmmk(view, a);
  object.position.set(a.x, a.y);
  object.boundsArea = object.getLocalBounds().rectangle.clone();
  view.cars.addChild(object);
  view.hits.set(a.id, object);
  updateLabOmmk(object, a, state);
  retainNature(view, a, object);
}

function createLabOmmk(view: LabView, a: LabAsset) {
  const object = new Container({ label: `vehicle:${a.kind}` });
  const v = definition(a.kind).vehicle?.();
  const side = a.kind.startsWith('ommk-side:');
  const angle = side ? (Math.cos(a.angle) < 0 ? Math.PI : 0) : a.angle;
  object.addChild(
    comparisonTrack(angle, side),
    (side ? (run: () => Container) => run() : gpuScope)(() =>
      createOmmk(
        definition(a.kind).object!.variant as OmmkVariant,
        { ...view.coalMaterials, ...view.platformMaterials },
        angle,
        side,
        1,
        v?.administration,
        v?.number,
      ),
    ),
  );
  return object;
}

function updateLabOmmk(object: Container, a: LabAsset, state: LabState) {
  const root = object.children[1] as Container,
    side = a.kind.startsWith('ommk-side:');
  const angle = side ? (Math.cos(a.angle) < 0 ? Math.PI : 0) : a.angle;
  updateOmmkMotion(root, ommkPreviewMotion(a, state));
  showOmmkAttachments(
    root,
    definition(a.kind).object!.variant as OmmkVariant,
    angle,
    side,
    state.anchors && a.id === state.selected,
  );
}
