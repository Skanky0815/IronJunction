import { placedFlatWagon } from '../rendering/flat-wagon-model';
import { flatWagonPreviewMotion } from './asset-lab-flat-wagon-preview';
import { Container, Graphics, Text } from '../rendering/scene';
import { flatWagonAnchors } from '../rendering/flat-wagon-model';
import { point, project, transform } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { flatWagonView } from './asset-lab-flat-wagon-drawing';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawFlatWagonAnchors(
  view: LabView,
  a: LabAsset,
  state: LabState,
) {
  if (a.id !== state.selected) return;
  const p = flatWagonView(a),
    layer = new Container();
  layer.position.set(a.x, a.y);
  for (const [id, at] of Object.entries(reviewAnchors(a, state))) {
    const q = (p.side ? g10SideProject : project)(
      transform(at, point(), p.angle),
    );
    const color = id.startsWith('shunter') ? 0x438967 : 0xb88938;
    const text = new Text({
      text: id,
      style: { fontFamily: 'Arial', fontSize: 11, fill: color },
    });
    text.scale.set(0.022);
    text.position.set(q.x + 0.1, q.y - 0.25);
    layer.addChild(
      new Graphics().circle(q.x, q.y, 0.06).stroke({ color, width: 0.025 }),
      text,
    );
  }
  view.marks.addChild(layer);
}

function reviewAnchors(a: LabAsset, state: LabState) {
  const p = flatWagonView(a);
  const anchors = flatWagonAnchors(p.variant);
  for (const part of placedFlatWagon(
    p.variant,
    p.load,
    0,
    flatWagonPreviewMotion(a, state).door,
  )) {
    if (part.id === 'flat') continue;
    for (const [id, at] of Object.entries(part.anchors ?? {}))
      anchors[part.id + '/' + id] = transform(at, part.position, part.angle);
  }
  return anchors;
}
