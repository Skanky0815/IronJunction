import { drawMask, marks, markIds } from './ownership/marks';
import { BufferImageSource, Texture } from '../scene';
import type { TextureSource } from '../scene';
import {
  ATLAS,
  CELL,
  cellOrigin,
  FONT_CELLS,
  FONT_CSS,
  GLYPH_CHARS,
  GLYPH_EM,
  GLYPH_FONTS,
  setGlyphAdvances,
  SPRITE_BOX,
  spriteCode,
} from './glyph-layout';
import type { GlyphFont, GlyphSprite } from './glyph-layout';

type Ctx = CanvasRenderingContext2D;
let atlas: TextureSource | null = null;

function inCell(ctx: Ctx, code: number, draw: (x: number, y: number) => void) {
  const { x, y } = cellOrigin(code);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, CELL.width, CELL.height);
  ctx.clip();
  draw(x, y);
  ctx.restore();
}

function drawFont(ctx: Ctx, font: GlyphFont) {
  const base = GLYPH_FONTS.indexOf(font) * FONT_CELLS,
    widths: number[] = [];
  ctx.font = FONT_CSS[font];
  [...GLYPH_CHARS].forEach((char, i) => {
    const small = char === '₈';
    const glyph = small ? '8' : char;
    const scale = small ? 0.62 : 1;
    inCell(ctx, base + i, (x, y) => {
      ctx.translate(x + CELL.originX, y + CELL.baseline);
      ctx.scale(scale, scale);
      ctx.fillText(glyph, 0, 0);
    });
    widths.push((ctx.measureText(glyph).width * scale) / GLYPH_EM);
  });
  setGlyphAdvances(font, widths);
}

function sprite(ctx: Ctx, name: GlyphSprite, draw: () => void) {
  inCell(ctx, spriteCode(name), (x, y) => {
    ctx.translate(x + SPRITE_BOX.x, y + SPRITE_BOX.y);
    ctx.beginPath();
    draw();
  });
}

function panel(ctx: Ctx, name: 'plaque' | 'square', rim: number, r: number) {
  const size = SPRITE_BOX.size;
  sprite(ctx, `${name}Ground`, () => {
    ctx.roundRect(0.5, 0.5, size - 1, size - 1, r + rim / 2);
    ctx.fill();
  });
  sprite(ctx, `${name}Rim`, () => {
    ctx.roundRect(
      rim / 2 + 0.5,
      rim / 2 + 0.5,
      size - rim - 1,
      size - rim - 1,
      r,
    );
    ctx.lineWidth = rim;
    ctx.stroke();
  });
}

function coverage(ctx: Ctx) {
  const rgba = ctx.getImageData(0, 0, ATLAS.width, ATLAS.height).data,
    out = new Uint8Array(ATLAS.width * ATLAS.height);
  for (let i = 0; i < out.length; i++) out[i] = rgba[i * 4 + 3];
  return out;
}

function drawAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS.width;
  canvas.height = ATLAS.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  for (const font of GLYPH_FONTS) drawFont(ctx, font);
  panel(ctx, 'plaque', 5, 8.8);
  panel(ctx, 'square', 2.9, 5.1);
  for (const id of markIds)
    for (const layer of marks[id].layers)
      sprite(ctx, layer, () =>
        drawMask(ctx, layer, marks[id].height, SPRITE_BOX.size),
      );
  return coverage(ctx);
}

function build() {
  const data = typeof document === 'undefined' ? null : drawAtlas();
  if (!data) return Texture.EMPTY.source;
  return new BufferImageSource({
    resource: data,
    width: ATLAS.width,
    height: ATLAS.height,
    format: 'r8unorm',
    alphaMode: 'no-premultiply-alpha',
    scaleMode: 'linear',
    mipmapFilter: 'linear',
    autoGenerateMipmaps: true,
    maxAnisotropy: 4,
  });
}

export const glyphAtlas = () => (atlas ??= build());
