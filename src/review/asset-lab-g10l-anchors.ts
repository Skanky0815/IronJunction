import { earlyParts } from '../rendering/g12-drawing';
import { regionalModel } from '../rendering/g12-liveries';
import { placedG12Parts } from '../rendering/g12-model';
import { placedS1Parts } from '../rendering/s1-model';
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
  const region = labRegion(asset),
    early = labEarly(asset);
  for (const part of (early
    ? earlyParts(early)
    : region
      ? regionalModel(region).placed
      : isLabG12(asset)
        ? placedG12Parts
        : isLabS1(asset)
          ? placedS1Parts
          : placedG10lParts)(angle, variant, motion)) {
    for (const [id, anchor] of Object.entries(part.anchors ?? {})) {
      const p = transform(anchor, part.position, part.angle);
      if (side && p.y < -1e-7) continue;
      layer.addChild(anchorMarker(id, (side ? g10SideProject : project)(p)));
    }
  }
  view.marks.addChild(layer);
}
