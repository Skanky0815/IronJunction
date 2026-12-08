import { Container, Graphics, Text } from 'pixi.js';

export type PlateKind = 'front' | 'cab' | 'tender' | 'emblem';
export const PLATE_SIZE: Record<PlateKind, number> = {
  front: 0.13,
  cab: 0.1,
  tender: 0.11,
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
export function classSign(cls: string) {
  const [letters, figures = ''] = cls.split(' '),
    half = CLASS_PLATE / 2,
    big = lettering(letters, 52),
    small = lettering(figures, 26);
  big.anchor.set(figures ? 1 : 0.5, 0.5);
  big.position.set(figures ? 6 : 0, -2);
  small.anchor.set(0, 0.5);
  small.position.set(8, 10);
  const sign = new Container();
  sign.addChild(
    new Graphics()
      .roundRect(-half, -half, CLASS_PLATE, CLASS_PLATE, 7)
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

const WING = [
  [-6, -10],
  [-36, -26],
  [-40, -12],
  [-36, 0],
  [-32, 12],
  [-8, 8],
];

export function emblemSign() {
  const g = new Graphics()
    .circle(0, 0, 52)
    .fill(PLATE_GROUND)
    .stroke({ color: PLATE_RIM, width: 6 });
  for (const side of [-1, 1])
    g.poly(WING.flatMap(([x, y]) => [side * x, y])).fill(PLATE_RIM);
  g.ellipse(0, 4, 8, 17).fill(PLATE_RIM);
  g.circle(0, -19, 6).fill(PLATE_RIM);
  g.poly([-9, 18, 9, 18, 13, 34, -13, 34]).fill(PLATE_RIM);
  const sign = new Container();
  sign.addChild(g);
  return sign;
}

export function plateSign(kind: PlateKind, number: string) {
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
};

export function portraitPlates(
  plaques: [PlateKind, number, number, number][],
  number: string,
  offset = 0,
): PortraitPlate[] {
  return plaques.map(([kind, x, , z]) => ({ kind, number, x: x + offset, z }));
}

const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

function canvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  [x, y]: number[],
  size: number,
  align: CanvasTextAlign = 'center',
) {
  ctx.font = `bold ${size}px Arial`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = css(PLATE_COLOR);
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

function canvasEmblem(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = css(PLATE_GROUND);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = css(PLATE_RIM);
  ctx.stroke();
  ctx.fillStyle = css(PLATE_RIM);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    WING.forEach(([x, y], i) =>
      i ? ctx.lineTo(side * x, y) : ctx.moveTo(side * x, y),
    );
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, 4, 8, 17, 0, 0, Math.PI * 2);
  ctx.arc(0, -19, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  [
    [-9, 18],
    [9, 18],
    [13, 34],
    [-13, 34],
  ].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
}

function canvasSign(ctx: CanvasRenderingContext2D, plate: PortraitPlate) {
  if (plate.kind === 'emblem') return canvasEmblem(ctx);
  const { cls } = locoIdentity(plate.number);
  if (plate.kind === 'cab' && cls) {
    const [letters, figures = ''] = cls.split(' ');
    canvasPanel(ctx, CLASS_PLATE, CLASS_PLATE);
    canvasText(
      ctx,
      letters,
      [figures ? 6 : 0, -2],
      52,
      figures ? 'right' : 'center',
    );
    canvasText(ctx, figures, [8, 10], 26, 'left');
    return;
  }
  const text = plateText(plate.kind, plate.number),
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
  const k = PLATE_SIZE[plate.kind] / 32;
  ctx.save();
  ctx.translate(plate.x, -plate.z);
  ctx.scale(k, k);
  canvasSign(ctx, plate);
  ctx.restore();
}
