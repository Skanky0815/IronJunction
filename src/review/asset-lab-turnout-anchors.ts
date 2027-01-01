import { mechanicalDriveLanternAnchor } from '../rendering/tracks/mechanical-drive-model';
import { Container, Graphics, Text } from '../rendering/scene';
import type { LabAsset } from './asset-lab-state';
import { definition } from './asset-lab-catalogue';
import { markSlipAnchors } from './asset-lab-junctions';
import { wyePivot } from './asset-lab-wye';
import {
  turnoutStudyNetwork,
  wyeStudyNetwork,
} from '../rendering/tracks/turnout-study-network';
import { turnoutEquipmentAnchors } from '../rendering/tracks/turnout-anchors';
import type { Vec3 } from '../rendering/modular/assembly';
import { point, project, transform } from '../rendering/modular/assembly';

const LABELS = { drive: 'Antrieb', lantern: 'Laterne', handLever: 'Handhebel' };

export function markTurnoutAnchors(layer: Container, asset: LabAsset) {
  const spec = definition(asset.kind).object;
  if (spec?.type === 'turnout' && spec.variant.startsWith('slip-'))
    return markSlipAnchors(layer, asset, spec.variant, drawAnchor);
  if (spec?.type !== 'turnout' || !spec.variant.startsWith('study-')) return;
  const side = spec.variant.endsWith('left') ? -1 : 1;
  const wye = spec.variant === 'study-wye';
  const pivot = wye ? wyePivot : point(17, side * 1.5);
  const n = wye ? wyeStudyNetwork() : turnoutStudyNetwork(side);
  const drive = asset.stretcherSide ?? 'left';
  const anchors = turnoutEquipmentAnchors(n, n.switches[0], drive);
  if (!wye)
    anchors.lantern = mechanicalDriveLanternAnchor(n, n.switches[0], drive);
  const column = anchorPoint(anchors.drive, asset, pivot);
  for (const [i, key] of (
    ['drive', 'lantern', 'handLever'] as const
  ).entries()) {
    const a = anchors[key];
    const p = anchorPoint(a, asset, pivot);
    drawAnchor(layer, p, column, LABELS[key], i);
  }
}

function anchorPoint(a: Vec3, asset: LabAsset, pivot: Vec3) {
  return project(
    transform(
      point(a.x - pivot.x, a.y - pivot.y, a.z - pivot.z),
      point(),
      asset.angle,
    ),
  );
}

function drawAnchor(
  layer: Container,
  p: { x: number; y: number },
  column: { x: number; y: number },
  label: string,
  i: number,
) {
  const mark = new Graphics()
    .circle(p.x, p.y, 0.12)
    .stroke({ color: 0xb18a3d, width: 0.025 });
  const text = new Text({
    text: label,
    style: { fontSize: 14, fill: 0x405744 },
  });
  text.scale.set(0.018);
  text.position.set(column.x + 1, column.y - 0.5 + i * 0.4);
  mark
    .moveTo(p.x, p.y)
    .lineTo(text.x - 0.1, text.y + 0.1)
    .stroke({ color: 0xb18a3d, width: 0.015 });
  layer.addChild(mark, text);
}
