import { Container, Graphics, Text } from '../rendering/scene';
import { placedGml } from '../rendering/gml-model';
import { project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { gmlView } from './asset-lab-gml-drawing';
import { gmlMotion } from './asset-lab-gml-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawGmlAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  const p = gmlView(a),
    layer = new Container();
  layer.position.set(a.x, a.y);
  for (const part of previewParts(a, state)) {
    for (const [id, at] of Object.entries(part.anchors ?? {})) {
      const q = (p.side ? g10SideProject : project)(
        transform(at, part.position, part.angle),
      );
      const text = new Text({
        text: part.id === 'flat' ? id : part.id + '/' + id,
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
  const p = gmlView(a);
  return placedGml(p.cab, p.loaded, a.angle, gmlMotion(a, state));
}
