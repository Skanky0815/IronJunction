import { Text, type Container } from 'pixi.js';
import type { PlacedPart } from './modular/assembly';
import { point, transform } from './modular/assembly';
import { liveDecal, wallSpec } from './live-decals';
export function addTownLettering(
  root: Container,
  parts: PlacedPart[],
  title = 'KOLONIALWAREN',
  angle = 0,
) {
  for (const part of parts) {
    const local = part.anchors?.lettering;
    if (!local || !part.id.startsWith('town:shop-sign:')) continue;
    const text = shopText(title);
    text.anchor.set(0.5);
    const board = part.shapes[0],
      available = board?.kind === 'box' ? board.size.x - 0.2 : 7.5;
    const width = Math.min(available, Math.max(1.2, text.width * 0.009)),
      size = width / Math.max(1, text.width);
    const anchor = transform(local, part.position, part.angle);
    const spec = wallSpec(
      point(0, 0, anchor.z),
      part.angle,
      1,
      size,
      size / 0.55,
    );
    liveDecal(text, { ...spec, anchor }, angle);
    root.addChild(text);
  }
}

function shopText(title: string) {
  return new Text({
    text: title.trim().slice(0, 48) || 'LADENGESCHÄFT',
    style: {
      fontFamily: 'Georgia, serif',
      fontSize: 32,
      fill: 0xf1dfb8,
      letterSpacing: 1.2,
    },
  });
}
