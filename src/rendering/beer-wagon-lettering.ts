import { beerDimensions, beerNumber } from '../shared/beer-wagon';
import { layoutText } from './lettering/glyph-layout';
import { createLegends, wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import type { Container } from './scene';

type Row = [string, number, number, number, number, number];
function signs(cab: boolean, number: string): Row[] {
  const { half } = beerDimensions(cab);
  const paper = 0xfff9e9;
  return [
    ['K. Bay. Sts. B', half - 0.46, 1.87, 0.63, 0.15, 0x191b18],
    [number, half - 0.46, 1.66, cab ? 0.51 : 0.45, 0.17, 0x191b18],
    ['Biertransport', -half + 0.47, 1.8, 0.51, 0.092, paper],
    ['über Georgensgmünd', -half + 0.47, 1.62, 0.52, 0.082, paper],
  ];
}
export function beerSigns(
  object: Container,
  angle: number,
  cab: boolean,
  side: boolean,
  number: string = beerNumber(cab),
) {
  const legends = createLegends(object, side);
  const { center } = beerDimensions(cab);
  for (const s of [-1, 1]) {
    for (const [text, x, z, width, h, fill] of signs(cab, number)) {
      const anchor = point(center + s * x, s * 1.425, z);
      const scale = width / layoutText(text).width;
      legends.add(
        { text, fill, anchor: [0.5, 0.5] },
        wallSpec(anchor, angle, s, scale / 32, h / 32),
      );
    }
  }
  legends.mount();
}

export function beerPortraitSigns(
  cab: boolean,
  number: string = beerNumber(cab),
) {
  const { center } = beerDimensions(cab);
  return (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [text, x, z, w, h, color] of signs(cab, number)) {
      ctx.save();
      ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
      ctx.translate(center + x, -z);
      ctx.scale(w / ctx.measureText(text).width, h / 32);
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  };
}
