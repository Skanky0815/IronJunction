import type { Plaque } from './loco-plate-lettering';
import { markCanvas } from './lettering/ownership/marks';
import { Container, Graphics, Text, Sprite, Texture } from './scene';

export type PlateKind = 'front' | 'cab' | 'tender' | 'emblem' | 'imperial';
export const PLATE_SIZE: Record<PlateKind, number> = {
  front: 0.13,
  cab: 0.1,
  tender: 0.11,
  imperial: 0.078,
  emblem: 0.1,
};
export const PLATE_COLOR = 0xd9c38b;
export const PLATE_GROUND = 0x1b1d1a;
export const PLATE_RIM = 0xc9a95b;

export function locoIdentity(number: string) {
  const plain = number.replace(/K\.?\s?P\.?\s?E\.?\s?V\.?/g, '').trim();
  const [cls, serial] = plain.split('·').map((part) => part.trim());
  return serial
    ? { cls, serial }
    : { cls: '', serial: plain.match(/\d+$/)?.[0] ?? plain };
}

export function plateText(kind: PlateKind, number: string) {
  const { cls, serial } = locoIdentity(number);
  return kind === 'cab' && cls ? cls : serial;
}

function lettering(text: string, fontSize = 32) {
  const t = new Text({
    text,
    resolution: 2,
    style: {
      fontFamily: 'Arial',
      fontSize,
      fill: PLATE_COLOR,
      align: 'center',
      fontWeight: 'bold',
    },
  });
  t.anchor.set(0.5);
  return t;
}

export const CLASS_PLATE = 84;
export function classLayout(cls: string) {
  const [letters, figures = ''] = cls.split(' ');
  const extra = Math.max(0, figures.length - 2) * 13;
  return {
    letters,
    figures,
    width: CLASS_PLATE + extra,
    letterX: figures ? 6 - extra / 2 : 0,
    figureX: 8 - extra / 2,
  };
}
export function classSign(cls: string) {
  const { letters, figures, width, letterX, figureX } = classLayout(cls),
    half = CLASS_PLATE / 2,
    big = lettering(letters, 52),
    small = lettering(figures, 26);
  big.anchor.set(figures ? 1 : 0.5, 0.5);
  big.position.set(letterX, -2);
  small.anchor.set(0, 0.5);
  small.position.set(figureX, 10);
  const sign = new Container();
  sign.addChild(
    new Graphics()
      .roundRect(-width / 2, -half, width, CLASS_PLATE, 7)
      .fill(PLATE_GROUND)
      .stroke({ color: PLATE_RIM, width: 4 }),
    big,
    small,
  );
  return sign;
}

export function plaqueText(text: string) {
  const sign = new Container(),
    t = lettering(text),
    lines = text.split('\n'),
    w = Math.max(...lines.map((l) => l.length)) * 19 + 22,
    h = lines.length * 37 + 10;
  sign.addChild(
    new Graphics()
      .roundRect(-w / 2, -h / 2, w, h, 7)
      .fill(PLATE_GROUND)
      .stroke({ color: PLATE_RIM, width: 4 }),
    t,
  );
  return sign;
}

type LocoMark = 'preussenLoco' | 'elsassLoco';
const emblemTextures: Partial<Record<LocoMark, Texture>> = {};

export function emblemSign(mark: LocoMark = 'preussenLoco') {
  const sign = new Container();
  if (typeof document === 'undefined') return sign;
  emblemTextures[mark] ??= Texture.from(markCanvas(mark));
  const badge = new Sprite(emblemTextures[mark]);
  badge.anchor.set(0.5);
  badge.setSize(110, 110);
  sign.addChild(badge);
  return sign;
}

export function plateSign(kind: PlateKind, number: string) {
  if (kind === 'imperial') return emblemSign('elsassLoco');
  if (kind === 'emblem') return emblemSign();
  const { cls } = locoIdentity(number);
  if (kind === 'cab' && cls) return classSign(cls);
  return plaqueText(plateText(kind, number));
}

export type PortraitPlate = {
  kind: PlateKind;
  number: string;
  x: number;
  z: number;
  text?: string;
  height?: number;
  paint?: number;
};

export function portraitPlates(
  plaques: Plaque[],
  number: string,
  offset = 0,
): PortraitPlate[] {
  return plaques
    .filter((p) => p[4] !== 'rear')
    .map(([kind, x, , z, label]) => {
      const plate = { kind, number, x: x + offset, z };
      if (typeof label === 'number') return { ...plate, height: label };
      if (typeof label !== 'object') return plate;
      return {
        ...plate,
        height: label.height,
        paint: label.paint,
        text: label.text + (label.serial ? locoIdentity(number).serial : ''),
      };
    });
}

const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

function canvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  [x, y]: number[],
  size: number,
  align: CanvasTextAlign = 'center',
  color = PLATE_COLOR,
) {
  ctx.font = `bold ${size}px Arial`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = css(color);
  const lines = text.split('\n');
  lines.forEach((line, i) =>
    ctx.fillText(line, x, y + (i - (lines.length - 1) / 2) * size * 1.15),
  );
}

function canvasPanel(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 7);
  ctx.fillStyle = css(PLATE_GROUND);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = css(PLATE_RIM);
  ctx.stroke();
}

function canvasSign(ctx: CanvasRenderingContext2D, plate: PortraitPlate) {
  if (plate.paint !== undefined)
    return canvasText(ctx, plate.text ?? '', [0, 0], 32, 'center', plate.paint);
  if (plate.kind === 'imperial')
    return ctx.drawImage(markCanvas('elsassLoco'), -55, -55, 110, 110);
  if (plate.kind === 'emblem')
    return ctx.drawImage(markCanvas('preussenLoco'), -55, -55, 110, 110);
  const { cls } = locoIdentity(plate.number);
  if (plate.text === undefined && plate.kind === 'cab' && cls) {
    const { letters, figures, width, letterX, figureX } = classLayout(cls);
    canvasPanel(ctx, width, CLASS_PLATE);
    canvasText(ctx, letters, [letterX, -2], 52, figures ? 'right' : 'center');
    canvasText(ctx, figures, [figureX, 10], 26, 'left');
    return;
  }
  const text = plate.text ?? plateText(plate.kind, plate.number),
    lines = text.split('\n');
  canvasPanel(
    ctx,
    Math.max(...lines.map((l) => l.length)) * 19 + 22,
    lines.length * 37 + 10,
  );
  canvasText(ctx, text, [0, 0], 32);
}

export function paintPortraitPlate(
  ctx: CanvasRenderingContext2D,
  plate: PortraitPlate,
) {
  const k = (plate.height ?? PLATE_SIZE[plate.kind]) / 32;
  ctx.save();
  ctx.translate(plate.x, -plate.z);
  ctx.scale(k, k);
  canvasSign(ctx, plate);
  ctx.restore();
}
