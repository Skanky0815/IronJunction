import { placedBorries, placedS5El } from '../rendering/s3-elsass';
import { placedP31MParts, placedP2MParts } from '../rendering/p2-mecklenburg';
import { passengerDrawing } from '../rendering/p42-liveries';
import { earlyParts } from '../rendering/g12-drawing';
import { regionalModel } from '../rendering/g12-liveries';
import { placedG12Parts } from '../rendering/g12-model';
import {
  placedS1Parts,
  placedP31Parts,
  placedG1Parts,
  placedG2Parts,
  placedG41Parts,
  placedG42Parts,
  placedG43Parts,
  placedG51Parts,
  placedG54Parts,
  placedP1Parts,
  placedP2Parts,
  placedP32Parts,
} from '../rendering/s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedS6Parts,
  placedS10Parts,
  placedS102Parts,
  placedS101Parts,
  placedP42Parts,
  placedVIIIV1Parts,
  placedS2Parts,
  placedS7Parts,
  placedP7Parts,
  placedP10Parts,
  placedP6Parts,
  placedXIIH2Parts,
  placedP41Parts,
  placedP41OParts,
  placedS52OParts,
  placedS3OParts,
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
  isLabP42,
  isLabS3O,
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
  if (/^(loco:s102$|s102-model:)/.test(asset.kind)) return placedS102Parts;
  if (asset.kind.startsWith('s10-model:')) return placedS10Parts;
  if (asset.kind === 'loco:s101b' || asset.kind.startsWith('s101b-model:'))
    return placedBorries;
  if (/^s101(el)?-model:/.test(asset.kind)) return placedS101Parts;
  if (isLabS6(asset)) return placedS6Parts;
  if (asset.kind.startsWith('p42o-model:')) return passengerDrawing('p42o')[0];
  if (asset.kind.startsWith('viiiv1-model:')) return placedVIIIV1Parts;
  if (/^(loco:s2$|s2-model:)/.test(asset.kind)) return placedS2Parts;
  if (/^(loco:s7$|s7-model:)/.test(asset.kind)) return placedS7Parts;
  if (/^(loco:p7$|p7-model:)/.test(asset.kind)) return placedP7Parts;
  if (/^(loco:p10$|p10-model:)/.test(asset.kind)) return placedP10Parts;
  if (/^(loco:p6$|p6-model:)/.test(asset.kind)) return placedP6Parts;
  if (asset.kind.startsWith('xiih2-model:')) return placedXIIH2Parts;
  return expressParts(asset);
}

function expressParts(asset: LabAsset) {
  if (asset.kind.startsWith('p41-model:')) return placedP41Parts;
  if (isLabP42(asset)) return placedP42Parts;
  if (asset.kind.startsWith('p41o-model:')) return placedP41OParts;
  if (asset.kind.startsWith('s52o-model:')) return placedS52OParts;
  if (isLabS3O(asset)) return placedS3OParts;
  if (isLabS52(asset)) return placedS52Parts;
  if (asset.kind === 'loco:s5el' || asset.kind.startsWith('s5el-model:'))
    return placedS5El;
  if (isLabS51(asset)) return placedS51Parts;
  if (isLabS4(asset)) return placedS4Parts;
  if (isLabS3(asset)) return placedS3Parts;
  return singleParts(asset);
}
function singleParts(asset: LabAsset) {
  if (asset.kind === 'loco:p31m' || asset.kind.startsWith('p31m-model:'))
    return placedP31MParts;
  if (asset.kind.startsWith('p31-model:') || asset.kind === 'loco:p31')
    return placedP31Parts;
  if (asset.kind === 'loco:p2m' || asset.kind.startsWith('p2m-model:'))
    return placedP2MParts;
  if (asset.kind.startsWith('g1-model:') || asset.kind === 'loco:g1')
    return placedG1Parts;
  if (asset.kind.startsWith('g2-model:') || asset.kind === 'loco:g2')
    return placedG2Parts;
  if (asset.kind.startsWith('g41-model:') || asset.kind === 'loco:g41')
    return placedG41Parts;
  if (asset.kind.startsWith('g42-model:') || asset.kind === 'loco:g42')
    return placedG42Parts;
  if (asset.kind.startsWith('g43-model:') || asset.kind === 'loco:g43')
    return placedG43Parts;
  if (asset.kind.startsWith('g51-model:') || asset.kind === 'loco:g51')
    return placedG51Parts;
  if (asset.kind.startsWith('g54-model:') || asset.kind === 'loco:g54')
    return placedG54Parts;
  if (asset.kind.startsWith('p1-model:') || asset.kind === 'loco:p1')
    return placedP1Parts;
  if (asset.kind.startsWith('p2-model:') || asset.kind === 'loco:p2')
    return placedP2Parts;
  if (asset.kind.startsWith('p32-model:') || asset.kind === 'loco:p32')
    return placedP32Parts;
  return isLabS1(asset) ? placedS1Parts : placedG10lParts;
}
