import { saxBaggage } from '../shared/sax-baggage';
import { bayBaggageAnchors } from '../rendering/bay-baggage';
import { Container, Graphics, Text } from '../rendering/scene';
import { postalAnchors } from '../rendering/post4-model';
import { pw4Anchors } from '../rendering/pw4-anchors';
import { projectWagonAnchor } from './asset-lab-wagon-depth';
import { definition } from './asset-lab-catalogue';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawPw4Anchors(view: LabView, a: LabAsset, state: LabState) {
  if (a.id !== state.selected) return;
  const mode = definition(a.kind).object!.variant.split(':')[1];
  const side = ['side', 'opposite', 'front', 'rear'].includes(mode),
    layer = new Container();
  const angle =
    mode === 'opposite'
      ? Math.PI
      : ['front', 'rear'].includes(mode)
        ? a.angle
        : side
          ? 0
          : a.angle;
  for (const [id, p] of Object.entries(anchors(a))) {
    const q = projectWagonAnchor(p, 0, a, side, angle);
    if (side && p.y * Math.cos(angle) < 0) continue;
    const color = id.startsWith('shunter') ? 0x438967 : 0xb88938;
    layer.addChild(
      new Graphics().circle(q.x, q.y, 0.065).stroke({ color, width: 0.025 }),
    );
    if (/^(coupling|shunter|loading|tail:round)/.test(id))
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

function anchors(a: LabAsset) {
  if (a.kind.startsWith('pw4:sax241')) return pw4Anchors(saxBaggage.pivot);
  return a.kind.startsWith('pw4:bay06:')
    ? bayBaggageAnchors()
    : a.kind.startsWith('pw4:postal:')
      ? postalAnchors()
      : pw4Anchors();
}
