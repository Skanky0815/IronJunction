import { point, transform } from '../modular/assembly';
import type { Vec3 } from '../modular/assembly';
import {
  ASCENT,
  ATLAS,
  CELL,
  cellOrigin,
  GLYPH_EM,
  layoutText,
  LINE_HEIGHT,
  SPRITE_BOX,
  spriteCode,
} from './glyph-layout';
import type { GlyphSprite, TextLayout } from './glyph-layout';

export type DecalSpec = {
  slope?: number;
  anchor: Vec3;
  along: number;
  kx: number;
  kz: number;
  bias?: number;
};
export type LegendText = TextLayout & {
  text: string;
  fill: number;
  anchor?: [number, number];
  slots?: number;
};
export type LetterQuad = {
  points: [Vec3, Vec3, Vec3, Vec3];
  uv: [number, number, number, number];
  normal: Vec3;
  color: number;
  slot?: number;
  em?: Vec3;
  bias?: number;
};
export type Box = { left: number; top: number; right: number; bottom: number };

export const LETTER_OFFSET = 0.012;
export const SIGN_BIAS = 0.03;

export function wallSpec(
  local: Vec3,
  angle: number,
  side: number,
  kx: number,
  kz = kx,
  bias?: number,
): DecalSpec {
  return {
    anchor: transform(local, point(), angle),
    along: angle + (side < 0 ? Math.PI : 0),
    kx,
    kz,
    bias,
  };
}

export const wallNormal = ({ along }: DecalSpec) =>
  point(-Math.sin(along), Math.cos(along), 0);
const wallAlong = ({ along }: DecalSpec) =>
  point(Math.cos(along), Math.sin(along), 0);

function wallPoint(spec: DecalSpec, x: number, y: number, lift: number) {
  const a = wallAlong(spec),
    n = wallNormal(spec);
  lift -= y * spec.kz * (spec.slope ?? 0);
  return point(
    spec.anchor.x + a.x * x * spec.kx + n.x * lift,
    spec.anchor.y + a.y * x * spec.kx + n.y * lift,
    spec.anchor.z - y * spec.kz,
  );
}

export function shiftedSpec(spec: DecalSpec, x: number, y: number): DecalSpec {
  return { ...spec, anchor: wallPoint(spec, x, y, 0) };
}

function quad(spec: DecalSpec, box: Box, color: number): LetterQuad {
  const at = (x: number, y: number) => wallPoint(spec, x, y, LETTER_OFFSET);
  return {
    points: [
      at(box.left, box.top),
      at(box.right, box.top),
      at(box.right, box.bottom),
      at(box.left, box.bottom),
    ],
    uv: [0, 0, 0, 0],
    normal: wallNormal(spec),
    color,
    bias: spec.bias,
  };
}

function cellBox(x: number, y: number, size: number): Box {
  const k = size / GLYPH_EM,
    left = x - CELL.originX * k,
    top = y - CELL.baseline * k;
  return {
    left,
    top,
    right: left + CELL.width * k,
    bottom: top + CELL.height * k,
  };
}

function cellUv(code: number): LetterQuad['uv'] {
  const { x, y } = cellOrigin(code);
  return [
    x / ATLAS.width,
    y / ATLAS.height,
    (x + CELL.width) / ATLAS.width,
    (y + CELL.height) / ATLAS.height,
  ];
}

function slotQuads(text: LegendText, spec: DecalSpec, size: number) {
  const a = wallAlong(spec),
    reach = size * spec.kx,
    y = (ASCENT - (text.anchor?.[1] ?? 0) * LINE_HEIGHT) * size;
  return Array.from({ length: text.slots ?? 0 }, (_, slot) => ({
    ...quad(spec, cellBox(0, y, size), text.fill),
    uv: cellUv(0),
    slot,
    em: point(a.x * reach, a.y * reach, 0),
  }));
}

export function legendQuads(text: LegendText, spec: DecalSpec): LetterQuad[] {
  const size = text.size ?? 32;
  if (text.slots) return slotQuads(text, spec, size);
  const { glyphs, width, height } = layoutText(text.text, text),
    [ax, ay] = text.anchor ?? [0, 0];
  return glyphs.map(({ code, x, y }) => ({
    ...quad(
      spec,
      cellBox((x - ax * width) * size, (y - ay * height) * size, size),
      text.fill,
    ),
    uv: cellUv(code),
  }));
}

export function legendBox(text: LegendText): Box {
  const size = text.size ?? 32,
    { width, height } = layoutText(text.text, text),
    [ax, ay] = text.anchor ?? [0, 0],
    left = -ax * width * size,
    top = -ay * height * size;
  return { left, top, right: left + width * size, bottom: top + height * size };
}

export function spriteQuad(
  sprite: GlyphSprite,
  spec: DecalSpec,
  box: Box,
  color: number,
  [from, to]: [number, number] = [0, 1],
): LetterQuad {
  const { x, y } = cellOrigin(spriteCode(sprite)),
    u = (part: number) =>
      (x + SPRITE_BOX.x + part * SPRITE_BOX.size) / ATLAS.width,
    top = (y + SPRITE_BOX.y) / ATLAS.height;
  return {
    ...quad(spec, box, color),
    uv: [u(from), top, u(to), top + SPRITE_BOX.size / ATLAS.height],
  };
}
