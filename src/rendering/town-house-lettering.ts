import type { Container } from 'pixi.js';
import type { PlacedPart } from './modular/assembly';
import { HEIGHT_SLANT, transform } from './modular/assembly';
import { legendBox } from './lettering/letter-quads';
import { SIGN_BIAS, createLegends } from './lettering/lettering';
import type { LegendText } from './lettering/lettering';

const shopLegend = (title: string): LegendText => ({
  text: title.trim().slice(0, 48) || 'LADENGESCHÄFT',
  font: 'serif',
  fill: 0xf1dfb8,
  letterSpacing: 1.2,
  anchor: [0.5, 0.5],
});

export function addTownLettering(
  root: Container,
  parts: PlacedPart[],
  title = 'KOLONIALWAREN',
  angle = 0,
) {
  const legends = createLegends(root),
    legend = shopLegend(title),
    span = legendBox(legend),
    length = Math.max(1, span.right - span.left);
  for (const part of parts) {
    const local = part.anchors?.lettering;
    if (!local || !part.id.startsWith('town:shop-sign:')) continue;
    const board = part.shapes[0],
      available = board?.kind === 'box' ? board.size.x - 0.2 : 7.5,
      size = Math.min(available, Math.max(1.2, length * 0.009)) / length;
    legends.add(legend, {
      anchor: transform(local, part.position, part.angle),
      along: part.angle,
      kx: size,
      kz: size / HEIGHT_SLANT,
      bias: SIGN_BIAS,
    });
  }
  legends.mount(angle);
}
