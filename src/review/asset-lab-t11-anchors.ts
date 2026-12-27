import { Container, Graphics, Text } from '../rendering/scene';
import { placedT11Parts } from '../rendering/t11-model';
import { assemblyAnchor, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { labT11View } from './asset-lab-t11';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawT11Anchors(view: LabView, asset: LabAsset) {
  const { side, angle, key } = labT11View(asset),
    parts = placedT11Parts(angle, false, undefined, key),
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  for (const id of Object.keys(parts[0].anchors!)) {
    const p = assemblyAnchor(parts, parts[0].id, id)!;
    if (side && p.y < 0) continue;
    const q = (side ? g10SideProject : project)(p),
      marker = new Container();
    marker.position.set(q.x, q.y);
    marker.addChild(
      new Graphics()
        .circle(0, 0, 0.065)
        .stroke({ color: 0xb88938, width: 0.02 }),
    );
    const text = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 12, fill: 0x405744 },
    });
    text.scale.set(0.014);
    text.position.set(0.1, -0.1);
    marker.addChild(text);
    layer.addChild(marker);
  }
  view.marks.addChild(layer);
}
