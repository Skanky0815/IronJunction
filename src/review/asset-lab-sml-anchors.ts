import { Container, Graphics, Text } from '../rendering/scene';
import { smlAnchors } from '../rendering/sml-anchors';
import { point, project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { definition } from './asset-lab-catalogue';
import { smlViewAngle } from './asset-lab-sml-views';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawSmlAnchors(view: LabView, asset: LabAsset) {
  const variant = definition(asset.kind).object!.variant;
  const end = variant.split(':')[2];
  const angle = end ? smlViewAngle(end, asset.angle) : asset.angle;
  const layer = new Container();
  layer.position.set(asset.x, asset.y);
  for (const [id, p] of Object.entries(smlAnchors(variant.startsWith('cab')))) {
    const q = (end ? g10SideProject : project)(transform(p, point(), angle));
    const dot = new Graphics()
      .circle(q.x, q.y, 0.07)
      .stroke({ color: 0xb88938, width: 0.025 });
    const label = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 12, fill: 0x805f28 },
    });
    label.scale.set(0.018);
    label.position.set(q.x + 0.1, q.y - 0.15);
    layer.addChild(dot, label);
  }
  view.marks.addChild(layer);
}
