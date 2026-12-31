import { wagonLegends } from './goods-wagon-lettering';
import { feldNumber, beerDimensions, beerNumber } from '../shared/beer-wagon';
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
function feldSigns(number: string): Row[] {
  const { half } = beerDimensions(true);
  const ink = 0x16352b;
  return [
    ['Biertransport', -half + 0.47, 1.8, 0.51, 0.092, 0xfff9e9],
    ['Dresden', -half + 0.47, 1.62, 0.45, 0.095, 0xfff9e9],
    ['K.Sächs.Sts.E.B.', half - 0.46, 1.68, 0.64, 0.105, ink],
    [number, half - 0.46, 1.48, 0.5, 0.16, ink],
  ];
}
function feldPlate(center: number, half: number) {
  return {
    x: center + half - 0.46,
    reverseX: center - half + 0.46,
    y: 1.425,
    z: 1.91,
    height: 0.2,
    mark: 'sachsen',
    emblemTint: 0x222522,
  } as const;
}
export function beerSigns(
  object: Container,
  angle: number,
  cab: boolean,
  side: boolean,
  number: string = beerNumber(cab),
  feld = false,
) {
  const legends = createLegends(object, side);
  const { center, half } = beerDimensions(cab);
  if (feld) wagonLegends(object, angle, side, feldPlate(center, half)).mount();
  const rows = feld ? feldSigns(number) : signs(cab, number);
  for (const s of [-1, 1]) {
    for (const [text, x, z, width, h, fill] of rows) {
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

function paintRows(rows: Row[], center: number) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [text, x, z, w, h, color] of rows) {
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
export function beerPortraitSigns(cab: boolean, number?: string, feld = false) {
  const { center, half } = beerDimensions(cab);
  if (feld)
    return [
      feldPlate(center, half),
      paintRows(feldSigns(number ?? feldNumber()), center),
    ];
  return [paintRows(signs(cab, number ?? beerNumber(cab)), center)];
}
