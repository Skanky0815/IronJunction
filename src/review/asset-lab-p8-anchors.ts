import { p8PreviewMotion } from './asset-lab-p8-preview';
import { definition } from './asset-lab-catalogue';
import { Container, Graphics, Text } from '../rendering/scene';
import type { P8Variant } from '../rendering/p8-model';
import { p8DisplayOffset } from '../rendering/p8-model';
import { p8Anchors } from '../rendering/p8-anchors';
import { point, transform, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { labP8View } from './asset-lab-p8';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawP8Anchors(view: LabView, asset: LabAsset, state: LabState) {
  const { side, angle } = labP8View(asset),
    variant = (definition(asset.kind).object?.variant ?? 'model') as P8Variant,
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  for (const [id, anchor] of Object.entries(
    p8Anchors(variant, p8PreviewMotion(asset, state)),
  )) {
    const p = transform(
      point(anchor.x + p8DisplayOffset(variant), anchor.y, anchor.z),
      point(),
      angle,
    );
    if (side && p.y < -1e-7) continue;
    layer.addChild(anchorMarker(id, (side ? g10SideProject : project)(p)));
  }
  view.marks.addChild(layer);
}

export function anchorMarker(id: string, q: { x: number; y: number }) {
  const marker = new Container();
  marker.position.set(q.x, q.y);
  marker.addChild(
    new Graphics().circle(0, 0, 0.065).stroke({ color: 0xb88938, width: 0.02 }),
  );
  const text = new Text({
    text: id,
    style: { fontFamily: 'Arial', fontSize: 12, fill: 0x405744 },
  });
  text.scale.set(0.014);
  text.position.set(0.1, -0.1);
  marker.addChild(text);
  return marker;
}
