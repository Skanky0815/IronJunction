import { regionalKey } from '../shared/t3-regional';
import { labT3View } from './asset-lab-t3';
import { Container, Graphics, Text } from '../rendering/scene';
import { placedT3Parts } from '../rendering/t3-model';
import { assemblyAnchor, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawT3Anchors(view: LabView, asset: LabAsset) {
  if (asset.kind.startsWith('t3-model:wheel')) return;
  const { side, angle } = labT3View(asset);
  const parts = placedT3Parts(angle, false, regionalKey(asset.kind)),
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  const root = parts.find((p) => p.id === 't3')!;
  for (const id of Object.keys(root.anchors!)) {
    const p = assemblyAnchor(parts, 't3', id)!;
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
