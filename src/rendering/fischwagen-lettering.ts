import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { railwayCodes } from '../shared/railways';
import { point } from './modular/assembly';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';

const ink = 0x282925;
const rows: [string, number, number, number, number][] = [
  [railwayCodes.sachsen, -2.96, 1.81, 0.17, 0.72],
  ['600145 P', -2.96, 1.59, 0.19, 0.86],
  ['Spezialwagen', -1.63, 1.96, 0.17, 0.82],
];

export function fishLettering(object: Container, angle = 0, sideView = false) {
  const legends = createLegends(object, sideView);
  for (const side of [-1, 1]) {
    for (const [text, x, z, h, squeeze] of rows) {
      const anchor = point(x, side * (G.halfWidth + 0.03), z);
      legends.add(
        { text, fill: ink, anchor: [0.5, 0.5] },
        wallSpec(anchor, angle, side, (h * squeeze) / 32, h / 32),
      );
    }
  }
  legends.mount();
}

export function paintFishLettering(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.fillStyle = '#' + ink.toString(16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [text, x, z, h, squeeze] of rows) {
    ctx.save();
    ctx.translate(x, -z);
    ctx.scale((h * squeeze) / 32, h / 32);
    ctx.font = 'bold 32px Arial';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
