import { Container, Graphics, Text } from '../rendering/scene';
import { placedTownHouseParts } from '../rendering/town-house-model';
import { project, transform } from '../rendering/modular/assembly';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';
export function drawTownAnchors(view: LabView, asset: LabAsset) {
  const g = new Container();
  const marks = g.addChild(new Graphics());
  g.position.set(asset.x, asset.y);
  for (const p of placedTownHouseParts(asset.kind, asset.angle))
    for (const [name, local] of Object.entries(p.anchors ?? {})) {
      const q = project(transform(local, p.position, p.angle));
      marks.circle(q.x, q.y, 0.1).stroke({ color: 0xb38a43, width: 0.03 });
      const label = new Text({
        text: name,
        style: { fontSize: 11, fill: 0x405744 },
      });
      label.scale.set(0.025);
      label.position.set(q.x + 0.13, q.y);
      g.addChild(label);
    }
  view.marks.addChild(g);
}
