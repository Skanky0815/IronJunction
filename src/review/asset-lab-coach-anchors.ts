import { wagonClasses } from '../simulation/wagon-classes';
import { Container, Graphics, Text } from '../rendering/scene';
import { placedCoachParts } from '../rendering/compartment-coach-model';
import { assemblyAnchor, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import type { CoachLivery } from '../rendering/compartment-coach-spec';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawCoachAnchors(view: LabView, asset: LabAsset) {
  const side = asset.kind.startsWith('coach-side:'),
    layer = new Container();
  const angle = side ? (Math.cos(asset.angle) < 0 ? Math.PI : 0) : asset.angle;
  const parts = placedCoachParts(
    asset.kind.split(':')[1] as CoachLivery,
    angle,
    wagonClasses.find((c) => c.key === asset.kind.split(':')[1])!.length,
  );
  layer.position.set(asset.x, asset.y);
  const root = parts.find((p) => p.id === 'coach')!;
  for (const id of Object.keys(root.anchors!)) {
    if (!id.startsWith('tail') && !id.startsWith('shunter')) continue;
    const p = assemblyAnchor(parts, 'coach', id)!;
    if (side && p.y < 0) continue;
    const q = (side ? g10SideProject : project)(p);
    layer.addChild(marker(id, q.x, q.y));
  }
  view.marks.addChild(layer);
}
function marker(id: string, x: number, y: number) {
  const layer = new Container(),
    color = id.startsWith('shunter') ? 0x438967 : 0xb88938;
  layer.position.set(x, y);
  layer.addChild(
    new Graphics().circle(0, 0, 0.1).stroke({ color, width: 0.025 }),
  );
  const text = new Text({
    text: id.startsWith('shunter')
      ? 'Rangierer · Fahrtrichtung rechts'
      : `Schlusstafel ${id.slice(5)}`,
    style: { fontFamily: 'Arial', fontSize: 12, fill: color },
  });
  text.scale.set(0.018);
  text.position.set(0.15, -0.15);
  layer.addChild(text);
  return layer;
}
