import { drawAnchorRows } from './asset-lab-anchor-rows';
import { brakeCabMount } from '../rendering/brake-cab-interior';
import { placedShort, shortAnchors } from '../rendering/short-wagon';
import { definition, labVehicle } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

function points(a: LabAsset) {
  const v = labVehicle(a.kind);
  const anchors = shortAnchors(v);
  const mount = brakeCabMount(placedShort(v));
  if (mount) {
    anchors.Bremserstand = mount.position;
    anchors.Handbremse = mount.control;
    anchors.Blickhöhe = mount.eye;
  }
  return anchors;
}

export function drawShortAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  drawAnchorRows(
    view,
    a,
    points(a),
    definition(a.kind).object?.variant === 'side',
  );
}
