import { projectWagonAnchor } from './asset-lab-wagon-depth';
import { g10CouplingTriggers } from '../rendering/g10-coupling-triggers';
import { Container, Graphics, Text } from '../rendering/scene';
import {
  G10_ATTACHMENT_LABELS,
  g10AttachmentAnchors,
} from '../rendering/g10-attachment-anchors';
import { g10HasCab } from '../rendering/g10-model';
import type { G10Variant } from '../rendering/g10-model';
import { wagonFrameCenter } from '../rendering/goods-wagon-frame';
import { point, project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import type { LabView } from './asset-lab-drawing';

export function drawG10Anchors(view: LabView, asset: LabAsset) {
  const cab = g10HasCab(definition(asset.kind).object!.variant as G10Variant),
    side = asset.kind.startsWith('g10-side:');
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  const layer = new Container();
  layer.position.set(asset.x, asset.y);
  for (const [id, p] of Object.entries(g10AttachmentAnchors(cab))) {
    if (side && p.y * Math.cos(angle) < 0) continue;
    const q = projectWagonAnchor(p, wagonFrameCenter(cab), asset, side, angle);
    const g = new Graphics(),
      color = id.startsWith('shunter') ? 0x438967 : 0xb88938;
    g.rect(q.x - 0.09, q.y - 0.09, 0.18, 0.18).stroke({ color, width: 0.025 });
    const label = new Text({
      text: G10_ATTACHMENT_LABELS[id as keyof typeof G10_ATTACHMENT_LABELS],
      style: { fontFamily: 'Arial', fontSize: 12, fill: color },
    });
    label.scale.set(0.022);
    label.position.set(q.x + 0.12, q.y - 0.3);
    layer.addChild(g, label);
  }
  markTriggers(layer, cab, side, angle);
  view.marks.addChild(layer);
}

function markTriggers(
  layer: Container,
  cab: boolean,
  side: boolean,
  angle: number,
) {
  for (const trigger of g10CouplingTriggers(cab)) {
    const p = trigger.position;
    const q = (side ? g10SideProject : project)(
      transform(point(p.x - wagonFrameCenter(cab), p.y, p.z), point(), angle),
    );
    layer.addChild(
      new Graphics()
        .circle(q.x, q.y, trigger.radius)
        .stroke({ color: 0xb66e42, width: 0.025 }),
    );
  }
}
