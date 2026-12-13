import { Container, Graphics, Text } from '../rendering/scene';
import { ommkAnchors } from '../rendering/ommk-anchors';
import { ommkSpec, type OmmkVariant } from '../rendering/ommk-spec';
import { projectWagonAnchor } from './asset-lab-wagon-depth';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawOmmkAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (a.id !== state.selected) return;
  const variant = definition(a.kind).object!.variant as OmmkVariant;
  const side = a.kind.startsWith('ommk-side:'),
    layer = new Container();
  const angle = side ? (Math.cos(a.angle) < 0 ? Math.PI : 0) : a.angle;
  for (const [id, p] of Object.entries(ommkAnchors(variant))) {
    const q = projectWagonAnchor(p, ommkSpec(variant).center, a, side, angle);
    if (side && p.y * Math.cos(angle) < 0) continue;
    const color = id.startsWith('shunter') ? 0x438967 : 0xb88938;
    layer.addChild(
      new Graphics().circle(q.x, q.y, 0.065).stroke({ color, width: 0.025 }),
    );
    if (/^(coupling|shunter|tail:round)/.test(id))
      anchorLabel(layer, id, q, color);
  }
  layer.position.set(a.x, a.y);
  view.marks.addChild(layer);
}

function anchorLabel(
  layer: Container,
  id: string,
  q: { x: number; y: number },
  color: number,
) {
  const label = new Text({
    text: id,
    style: { fontFamily: 'Arial', fontSize: 10, fill: color },
  });
  label.scale.set(0.022);
  label.position.set(
    q.x + 0.1,
    q.y - (id.startsWith('couplingTrigger') ? 0.05 : 0.3),
  );
  layer.addChild(label);
}
