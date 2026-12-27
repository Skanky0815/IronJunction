import { earlyParts } from '../rendering/g12-drawing';
import { regionalModel } from '../rendering/g12-liveries';
import { placedG12Parts } from '../rendering/g12-model';
import { placedS1Parts } from '../rendering/s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedS6Parts,
  placedS10Parts,
  placedS101Parts,
  placedS52Parts,
  placedS51Parts,
} from '../rendering/s3-model';
import { Container } from '../rendering/scene';
import { placedG10lParts } from '../rendering/g10l-model';
import { project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { anchorMarker } from './asset-lab-p8-anchors';
import {
  labEarly,
  labRegion,
  isLabG12,
  isLabS1,
  isLabS3,
  isLabS4,
  isLabS6,
  isLabS52,
  isLabS51,
  labG10lView,
  g10lPreviewMotion,
} from './asset-lab-g10l';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawG10lAnchors(
  view: LabView,
  asset: LabAsset,
  state: LabState,
) {
  const { variant, angle, side } = labG10lView(asset);
  const layer = new Container();
  layer.position.set(asset.x, asset.y);
  const motion = g10lPreviewMotion(asset, state);
  for (const part of labParts(asset)(angle, variant, motion)) {
    for (const [id, anchor] of Object.entries(part.anchors ?? {})) {
      const p = transform(anchor, part.position, part.angle);
      if (side && p.y < -1e-7) continue;
      layer.addChild(anchorMarker(id, (side ? g10SideProject : project)(p)));
    }
  }
  view.marks.addChild(layer);
}

function labParts(asset: LabAsset) {
  const region = labRegion(asset),
    early = labEarly(asset);
  if (early) return earlyParts(early);
  if (region) return regionalModel(region).placed;
  if (isLabG12(asset)) return placedG12Parts;
  if (asset.kind.startsWith('s10-model:')) return placedS10Parts;
  if (asset.kind.startsWith('s101-model:')) return placedS101Parts;
  if (isLabS6(asset)) return placedS6Parts;
  if (isLabS52(asset)) return placedS52Parts;
  if (isLabS51(asset)) return placedS51Parts;
  if (isLabS4(asset)) return placedS4Parts;
  if (isLabS3(asset)) return placedS3Parts;
  return isLabS1(asset) ? placedS1Parts : placedG10lParts;
}
