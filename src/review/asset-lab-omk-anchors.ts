import { projectWagonAnchor } from './asset-lab-wagon-depth';
import { OMK_ATTACHMENT_LABELS } from '../rendering/omk-attachment-anchors';
import { Container, Graphics, Text } from '../rendering/scene';
import { OMK } from '../rendering/omk-geometry';
import { omkRoot } from '../rendering/omk-model';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawOmkAnchors(view: LabView, asset: LabAsset) {
  const side = asset.kind.startsWith('omk-side:'),
    layer = new Container();
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  layer.position.set(asset.x, asset.y);
  for (const [id, p] of Object.entries(omkRoot().anchors!)) {
    if (id === 'center' || (side && p.y * Math.cos(angle) < 0)) continue;
    const q = projectWagonAnchor(p, OMK.center, asset, side, angle);
    const color = id.startsWith('coupling')
      ? 0xb66e42
      : id.startsWith('shunter')
        ? 0x438967
        : 0xb88938;
    layer.addChild(anchorSymbol(id, q, color));
    if (!id.startsWith('tail') && !id.startsWith('shunter')) continue;
    const label = new Text({
      text: OMK_ATTACHMENT_LABELS[id] ?? id,
      style: { fontFamily: 'Arial', fontSize: 12, fill: color },
    });
    label.scale.set(0.018);
    label.position.set(q.x + 0.1, q.y - 0.2);
    layer.addChild(label);
  }
  view.marks.addChild(layer);
}

function anchorSymbol(id: string, q: { x: number; y: number }, color: number) {
  const g = new Graphics();
  if (id.startsWith('couplingTrigger')) g.circle(q.x, q.y, 0.18);
  else g.rect(q.x - 0.065, q.y - 0.065, 0.13, 0.13);
  return g.stroke({ color, width: 0.025 });
}
