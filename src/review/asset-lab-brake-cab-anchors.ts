import { Container, Graphics, Text } from '../rendering/scene';
import { brakeCabStudy } from '../rendering/brake-cab-studies';
import { brakeCabMount } from '../rendering/brake-cab-interior';
import { point, project, transform } from '../rendering/modular/assembly';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawBrakeCabAnchors(view: LabView, asset: LabAsset) {
  const parts = brakeCabStudy(asset.kind.split(':')[1]);
  const mount = parts && brakeCabMount(parts);
  if (!mount) return;
  const layer = new Container();
  layer.position.set(asset.x, asset.y);
  for (const [label, p] of [
    ['Bremserstand', mount.position],
    ['Handbremse', mount.control],
    ['Blickhöhe', mount.eye],
  ] as const) {
    const q = project(transform(p, point(), asset.angle));
    const dot = new Graphics()
      .circle(q.x, q.y, 0.08)
      .stroke({ color: 0xb88938, width: 0.025 });
    const text = new Text({
      text: label,
      style: { fontFamily: 'Arial', fontSize: 12, fill: 0x805f28 },
    });
    text.scale.set(0.022);
    text.position.set(q.x + 0.12, q.y - 0.18);
    layer.addChild(dot, text);
  }
  view.marks.addChild(layer);
}
