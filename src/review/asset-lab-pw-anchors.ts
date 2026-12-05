import { pwViewAngle } from './asset-lab-pw';
import { Container, Graphics, Text } from 'pixi.js';
import { placedPwParts } from '../rendering/pw-model';
import { assemblyAnchor, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawPwAnchors(view: LabView, asset: LabAsset) {
  if (asset.kind.includes('crate:')) return;
  const { side, angle } = anchorView(asset);
  const parts = placedPwParts(angle),
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  const root = parts.find((p) => p.id === 'pw')!;
  for (const id of Object.keys(root.anchors!)) {
    const p = assemblyAnchor(parts, 'pw', id)!;
    if (side && p.y < 0) continue;
    const q = (side ? g10SideProject : project)(p);
    const marker = new Container();
    marker.position.set(q.x, q.y);
    marker.addChild(
      new Graphics()
        .circle(0, 0, 0.065)
        .stroke({ color: 0xb88938, width: 0.02 }),
    );
    const label = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 12, fill: 0x405744 },
    });
    label.scale.set(0.014);
    label.position.set(0.1, -0.1);
    marker.addChild(label);
    layer.addChild(marker);
  }
  view.marks.addChild(layer);
}

function anchorView(asset: LabAsset) {
  const variant = asset.kind.split(':').at(-1)!;
  return {
    side: variant !== 'model',
    angle: pwViewAngle(variant, asset.angle),
  };
}
