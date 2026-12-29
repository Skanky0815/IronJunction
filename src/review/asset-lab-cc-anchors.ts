import type { PlacedPart } from '../rendering/modular/assembly';
import { Container, Graphics, Text } from '../rendering/scene';
import { placedCcParts } from '../rendering/cc-model';
import {
  assemblyAnchor,
  project,
  point,
  transform,
} from '../rendering/modular/assembly';
import { CC } from '../rendering/cc-spec';
import type { CcVariant } from '../rendering/cc-spec';
import { g10SideProject } from '../rendering/g10-side-view';
import { ccPreviewMotion } from './asset-lab-cc-preview';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';

export function drawCcAnchors(view: LabView, asset: LabAsset, state: LabState) {
  const [, variant, mode] = asset.kind.split(':'),
    bogie = variant === 'bogie';
  const side = mode === 'side' || mode === 'opposite',
    angle = mode === 'opposite' ? Math.PI : side ? 0 : asset.angle;
  const m = ccPreviewMotion(asset, state);
  const parts = placedCcParts(bogie ? 'cc' : (variant as CcVariant), angle, {
    'ccBogie:front': m.front,
    'ccBogie:rear': m.rear,
  });
  const layer = new Container();
  layer.position.set(asset.x, asset.y);
  markPivots(layer, parts, bogie, angle, side);
  if (!bogie) markTailAnchors(layer, parts, side);
  view.marks.addChild(layer);
}
function markPivots(
  layer: Container,
  parts: PlacedPart[],
  bogie: boolean,
  angle: number,
  side: boolean,
) {
  for (const name of bogie ? ['front'] : ['rear', 'front']) {
    const pivot = assemblyAnchor(parts, 'cc:bogie:' + name, 'pivot');
    const p = pivot ?? assemblyAnchor(parts, 'cc:bogie:' + name, 'center')!;
    if (bogie) {
      const offset = transform(point(CC.pivot), point(), angle);
      p.x -= offset.x;
      p.y -= offset.y;
    }
    const q = (side ? g10SideProject : project)(p);
    layer.addChild(marker((pivot ? 'Drehzapfen ' : 'Achse ') + name, q.x, q.y));
  }
}
function markTailAnchors(
  layer: Container,
  parts: PlacedPart[],
  sideView: boolean,
) {
  for (const end of [-1, 1])
    for (const side of [-1, 1]) {
      const p = assemblyAnchor(
        parts,
        'cc:tail-holder:' + end + ':' + side,
        'tail',
      )!;
      if (sideView && p.y < 0) continue;
      const q = (sideView ? g10SideProject : project)(p);
      layer.addChild(
        marker('Schlusstafel · Wagenkasten ' + end + ':' + side, q.x, q.y),
      );
    }
}
function marker(label: string, x: number, y: number) {
  const marker = new Container();
  marker.position.set(x, y);
  marker.addChild(
    new Graphics().circle(0, 0, 0.12).stroke({ color: 0xb88938, width: 0.025 }),
  );
  const text = new Text({
    text: label,
    style: { fontFamily: 'Arial', fontSize: 12, fill: 0x79632d },
  });
  text.scale.set(0.018);
  text.position.set(0.15, -0.15);
  marker.addChild(text);
  return marker;
}
