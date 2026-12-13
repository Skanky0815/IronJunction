import { Container } from '../rendering/scene';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';
type InfrastructureView = Pick<LabView, 'bedding' | 'channels'>;

export function placeLabInfrastructure(
  view: InfrastructureView,
  asset: LabAsset,
  root: Container,
) {
  if (['turnout:wire-channel', 'turnout:wire-duct'].includes(asset.kind)) {
    view.channels.addChild(root);
    return true;
  }
  extractGroundParts(root, view, asset);
  return false;
}

function extractGroundParts(
  root: Container,
  view: InfrastructureView,
  asset: LabAsset,
) {
  for (const child of [...root.children]) {
    const layer =
      child.label === 'track-bed'
        ? view.bedding
        : /^wire-channel:(channel|duct)$/.test(child.label)
          ? view.channels
          : null;
    if (!layer) {
      extractGroundParts(child, view, asset);
      continue;
    }
    const group = new Container();
    group.position.set(asset.x, asset.y);
    group.addChild(child);
    layer.addChild(group);
  }
}
