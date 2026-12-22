import { Container, Graphics, Text } from '../rendering/scene';
import { bay339Anchors } from '../rendering/bay339';
import { BAY339_LENGTH } from '../shared/bay339';
import { hrmzAnchors } from '../rendering/hrmz-model';
import { hrmzPairPoses } from '../rendering/hrmz-pair';
import { point, transform } from '../rendering/modular/assembly';
import { projectWagonAnchor } from './asset-lab-wagon-depth';
import { definition } from './asset-lab-catalogue';
import { hrmzPreviewMotion } from './asset-lab-hrmz-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
export function drawHrmzAnchors(view: LabView, a: LabAsset, state: LabState) {
  if (a.id !== state.selected) return;
  const variant = definition(a.kind).object!.variant,
    mode = variant.split(':')[0],
    bay = variant.includes(':bay339'),
    cab = variant.endsWith(':cab');
  const side = ['side', 'opposite', 'front', 'rear', 'pair-side'].includes(
    mode,
  );
  const angle = viewAngle(mode, side, a.angle);
  const poses = labPoses(a, state, mode, bay, cab);
  const layer = new Container();
  for (const [i, pose] of poses.entries())
    for (const [id, p] of Object.entries(
      bay ? bay339Anchors(pose.cab) : hrmzAnchors(pose.cab),
    )) {
      if (side && p.y * Math.cos(angle + pose.angle) < 0) continue;
      const at = transform(p, point(pose.x, pose.y), pose.angle);
      mark(
        layer,
        poses.length > 1 ? `${i + 1}/${id}` : id,
        id,
        projectWagonAnchor(at, 0, a, side, angle),
      );
    }
  layer.position.set(a.x, a.y);
  view.marks.addChild(layer);
}
function mark(
  layer: Container,
  text: string,
  id: string,
  q: { x: number; y: number },
) {
  const color = id.startsWith('shunter') ? 0x438967 : 0xb88938;
  layer.addChild(
    new Graphics().circle(q.x, q.y, 0.065).stroke({ color, width: 0.025 }),
  );
  if (!/^(coupling|shunter|tail:round|load:pivot)/.test(id)) return;
  const label = new Text({
    text,
    style: { fontFamily: 'Arial', fontSize: 10, fill: color },
  });
  label.scale.set(0.022);
  label.position.set(
    q.x + 0.1,
    q.y - (id.startsWith('couplingTrigger') ? 0.05 : 0.3),
  );
  layer.addChild(label);
}

function viewAngle(mode: string, side: boolean, angle: number) {
  return mode === 'opposite'
    ? Math.PI
    : side && !['front', 'rear'].includes(mode)
      ? 0
      : angle;
}

function labPoses(
  a: LabAsset,
  state: LabState,
  mode: string,
  bay: boolean,
  cab: boolean,
) {
  return mode.startsWith('pair')
    ? hrmzPairPoses(
        hrmzPreviewMotion(a, state).bend,
        cab,
        bay ? BAY339_LENGTH : undefined,
      )
    : [{ x: 0, y: 0, angle: 0, cab }];
}
