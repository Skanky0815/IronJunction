import { Container, Graphics, Text } from '../rendering/scene';
import { ssmlDrawingParts } from '../rendering/ssml-drawing';
import { project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { ssmlView } from './asset-lab-ssml-drawing';
import { ssmlPreviewMotion } from './asset-lab-ssml-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawSsmlAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (state.selected !== a.id) return;
  const p = ssmlView(a),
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
  const p = ssmlView(a);
  return ssmlDrawingParts(
    p.load,
    a.angle,
    ssmlPreviewMotion(a, state),
    p.detail,
    p.saxonNumber,
  );
}
