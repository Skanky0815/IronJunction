import { g9Anchors } from '../rendering/g9-model';
import { shortAnchors } from '../rendering/g80-model';
import { definition } from './asset-lab-catalogue';
import { Container, Graphics, Text } from '../rendering/scene';
import type { G81Variant } from '../rendering/g81-model';
import { g81Anchors, g81DisplayOffset } from '../rendering/g81-model';
import { point, transform, project } from '../rendering/modular/assembly';
import { g10SideProject } from '../rendering/g10-side-view';
import { labG81View } from './asset-lab-g81';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset } from './asset-lab-state';

export function drawG81Anchors(view: LabView, asset: LabAsset) {
  const { side, angle } = labG81View(asset),
    variant = (definition(asset.kind).object?.variant ?? 'model') as G81Variant,
    layer = new Container();
  layer.position.set(asset.x, asset.y);
  const short =
    asset.kind.startsWith('g9-') || asset.kind === 'loco:g9'
      ? 'g9'
      : asset.kind.startsWith('g80-') || asset.kind === 'loco:g80';
  for (const [id, anchor] of Object.entries(
    short === 'g9'
      ? g9Anchors(variant)
      : short
        ? shortAnchors(variant)
        : g81Anchors(variant),
  )) {
    const p = transform(
      point(anchor.x + g81DisplayOffset(variant, short), anchor.y, anchor.z),
      point(),
      angle,
    );
    if (side && p.y < -1e-7) continue;
    layer.addChild(anchorMarker(id, (side ? g10SideProject : project)(p)));
  }
  view.marks.addChild(layer);
}

function anchorMarker(id: string, q: { x: number; y: number }) {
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
