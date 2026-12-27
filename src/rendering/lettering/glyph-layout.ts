import { markLayers } from './ownership/marks';
export const GLYPH_FONTS = ['bold', 'plain', 'serif'] as const;
export type GlyphFont = (typeof GLYPH_FONTS)[number];
export const GLYPH_SPRITES = [
  'plaqueGround',
  'plaqueRim',
  'squareGround',
  'squareRim',
  ...markLayers,
] as const;
export type GlyphSprite = (typeof GLYPH_SPRITES)[number];

export const GLYPH_EM = 64;
export const CELL = { width: 80, height: 96, originX: 8, baseline: 69 };
export const SPRITE_BOX = { x: CELL.originX, y: 16, size: GLYPH_EM };
const columns = 25;
export const GLYPH_CHARS =
  ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`' +
  'abcdefghijklmnopqrstuvwxyz{|}~ÄÖÜäöüß·–—°§₈';
export const FONT_CELLS = Math.ceil(GLYPH_CHARS.length / columns) * columns;
export const SPRITE_BASE = GLYPH_FONTS.length * FONT_CELLS;
export const ATLAS = {
  width: 2048,
  height:
    Math.ceil((SPRITE_BASE + GLYPH_SPRITES.length) / columns) * CELL.height,
  columns,
};
export const LINE_HEIGHT = 1.156;
export const ASCENT = 0.92;
export const FONT_CSS: Record<GlyphFont, string> = {
  bold: `bold ${GLYPH_EM}px Arial, sans-serif`,
  plain: `${GLYPH_EM}px Arial, sans-serif`,
  serif: `${GLYPH_EM}px Georgia, serif`,
};

const FALLBACK = GLYPH_CHARS.indexOf('?');
const NARROW = " !'.,:;|ijl·";
const WIDE = 'MWmw—';

export function glyphCode(font: GlyphFont, char: string) {
  const index = GLYPH_CHARS.indexOf(char);
  return (
    GLYPH_FONTS.indexOf(font) * FONT_CELLS + (index < 0 ? FALLBACK : index)
  );
}

export const spriteCode = (sprite: GlyphSprite) =>
  SPRITE_BASE + GLYPH_SPRITES.indexOf(sprite);

export const cellOrigin = (code: number) => ({
  x: (code % ATLAS.columns) * CELL.width,
  y: Math.floor(code / ATLAS.columns) * CELL.height,
});

function estimate(font: GlyphFont, char: string) {
  if (/[0-9]/.test(char)) return 0.556;
  const base = NARROW.includes(char)
    ? 0.28
    : WIDE.includes(char)
      ? 0.89
      : /[A-ZÄÖÜ]/.test(char)
        ? 0.7
        : 0.56;
  return font === 'bold' ? base * 1.05 : base;
}

const estimated = (font: GlyphFont) =>
  Float32Array.from(GLYPH_CHARS, (char) => estimate(font, char));
const advances: Record<GlyphFont, Float32Array> = {
  bold: estimated('bold'),
  plain: estimated('plain'),
  serif: estimated('serif'),
};

export function setGlyphAdvances(font: GlyphFont, values: ArrayLike<number>) {
  advances[font].set(values);
}

export const isBlank = (code: number) => code % FONT_CELLS === 0;
export const glyphAdvance = (code: number) =>
  advances[GLYPH_FONTS[Math.floor(code / FONT_CELLS)]][code % FONT_CELLS];

export type TextLayout = {
  font?: GlyphFont;
  size?: number;
  align?: 'left' | 'center';
  letterSpacing?: number;
  lineHeight?: number;
};
export type PlacedGlyph = { code: number; x: number; y: number };

function lineGlyphs(line: string, font: GlyphFont, spacing: number) {
  const glyphs: PlacedGlyph[] = [];
  let x = 0;
  for (const char of line) {
    const code = glyphCode(font, char);
    glyphs.push({ code, x, y: 0 });
    x += glyphAdvance(code) + spacing;
  }
  return { glyphs, width: Math.max(0, x - spacing) };
}

export function layoutText(text: string, style: TextLayout = {}) {
  const size = style.size ?? 32,
    step = style.lineHeight ? style.lineHeight / size : LINE_HEIGHT,
    spacing = (style.letterSpacing ?? 0) / size,
    lines = text
      .split('\n')
      .map((line) => lineGlyphs(line, style.font ?? 'bold', spacing)),
    width = Math.max(...lines.map((line) => line.width)),
    lead = ASCENT + (step - LINE_HEIGHT) / 2;
  const glyphs = lines.flatMap((line, i) => {
    const shift = style.align === 'center' ? (width - line.width) / 2 : 0;
    return line.glyphs
      .filter((glyph) => !isBlank(glyph.code))
      .map(({ code, x }) => ({ code, x: x + shift, y: i * step + lead }));
  });
  return { glyphs, width, height: lines.length * step };
}
