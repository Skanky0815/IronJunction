import { Container, Graphics, Text } from '../rendering/scene';
import { placedPfw } from '../rendering/pfw-model';
import { project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { pfwView } from './asset-lab-pfw-drawing';
import { pfwMotion } from './asset-lab-pfw-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawPfwAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  const p = pfwView(a),
    layer = new Container();
  layer.position.set(a.x, a.y);
  for (const part of previewParts(a, state)) {
    for (const [id, at] of Object.entries(part.anchors ?? {})) {
      const q = (p.side ? g10SideProject : project)(
        transform(at, part.position, part.angle),
      );
      const text = new Text({
        text: part.id === 'pfw' ? id : part.id + '/' + id,
        style: { fontFamily: 'Arial', fontSize: 11, fill: 0xb88938 },
      });
      text.position.set(q.x + 0.08, q.y - 0.22);
      text.scale.set(0.022);
      layer.addChild(
        new Graphics()
          .circle(q.x, q.y, 0.05)
          .stroke({ color: 0xb88938, width: 0.025 }),
        text,
      );
    }
  }
  view.marks.addChild(layer);
}

function previewParts(a: LabAsset, state: LabState) {
  return placedPfw(a.angle, pfwMotion(a, state));
}
