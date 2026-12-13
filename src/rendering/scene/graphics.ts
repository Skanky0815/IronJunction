import { Container, Resource } from './node';
import { Bounds, Point, Rectangle } from './math';
import type { Matrix, XY } from './math';
import type { Texture } from './texture';
type Context = CanvasRenderingContext2D;
type Color = number | string;
type Paint = {
  color?: Color;
  alpha?: number;
  texture?: Texture;
  matrix?: Matrix;
  textureSpace?: string;
  width?: number;
  cap?: CanvasLineCap;
  join?: CanvasLineJoin;
  alignment?: number;
};
type Op = (ctx: Context) => void;
export const css = (c: Color = 0xffffff) =>
  typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c;
function fill(ctx: Context, p: Paint) {
  const image = p.texture?.source.image;
  if (!image) {
    ctx.fillStyle = css(p.color);
    ctx.fill();
    return;
  }
  const pattern = ctx.createPattern(image, 'repeat');
  if (!pattern) return;
  const m = p.matrix,
    r = p.texture!.source.resolution;
  if (m)
    pattern.setTransform(
      new DOMMatrix([m.a / r, m.b / r, m.c / r, m.d / r, m.tx, m.ty]),
    );
  ctx.fillStyle = pattern;
  ctx.fill();
  if (p.color !== undefined && p.color !== 0xffffff) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = css(p.color);
    ctx.fill();
  }
}
function paint(ctx: Context, p: Paint, line: boolean) {
  ctx.save();
  ctx.globalAlpha *= p.alpha ?? 1;
  if (line) {
    ctx.strokeStyle = css(p.color);
    ctx.lineWidth = p.width ?? 1;
    ctx.lineCap = p.cap ?? 'butt';
    ctx.lineJoin = p.join ?? 'miter';
    ctx.stroke();
  } else fill(ctx, p);
  ctx.restore();
}
export class Graphics extends Container {
  context = new Resource();
  private ops: Op[] = [];
  private points = new Bounds();
  private pad = 0;
  private painted = true;
  version = 0;
  clip?: Rectangle;
  get empty() {
    return !this.ops.length;
  }
  clear() {
    this.ops.length = 0;
    this.points = new Bounds();
    this.pad = 0;
    this.painted = true;
    this.version++;
    return this;
  }
  private path(op: Op) {
    if (this.painted) this.ops.push((c) => c.beginPath());
    this.painted = false;
    this.ops.push(op);
    return this;
  }
  moveTo(x: number, y: number) {
    this.points.point(x, y);
    return this.path((c) => c.moveTo(x, y));
  }
  lineTo(x: number, y: number) {
    this.points.point(x, y);
    return this.path((c) => c.lineTo(x, y));
  }
  bezierCurveTo(
    a: number,
    b: number,
    c: number,
    d: number,
    x: number,
    y: number,
  ) {
    this.points.point(a, b);
    this.points.point(c, d);
    this.points.point(x, y);
    return this.path((ctx) => ctx.bezierCurveTo(a, b, c, d, x, y));
  }
  poly(input: readonly number[] | readonly XY[], close = true) {
    const pts =
      typeof input[0] === 'number'
        ? (input as number[])
        : (input as XY[]).flatMap((p) => [p.x, p.y]);
    for (let i = 0; i < pts.length; i += 2)
      this.points.point(pts[i], pts[i + 1]);
    return this.path((c) => {
      if (!pts.length) return;
      c.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
      if (close) c.closePath();
    });
  }
  roundRect(x: number, y: number, w: number, h: number, r: number) {
    this.points.point(x, y);
    this.points.point(x + w, y + h);
    return this.path((c) => c.roundRect(x, y, w, h, r));
  }
  rect(x: number, y: number, w: number, h: number) {
    return this.roundRect(x, y, w, h, 0);
  }
  ellipse(x: number, y: number, a: number, b: number) {
    this.points.point(x - a, y - b);
    this.points.point(x + a, y + b);
    return this.path((c) => {
      c.moveTo(x + a, y);
      c.ellipse(x, y, Math.abs(a), Math.abs(b), 0, 0, Math.PI * 2);
    });
  }
  circle(x: number, y: number, r: number) {
    return this.ellipse(x, y, r, r);
  }
  private finish(style: Color | Paint, line: boolean) {
    const p = typeof style === 'object' ? style : { color: style };
    if (line) this.pad = Math.max(this.pad, (p.width ?? 1) / 2);
    this.ops.push((c) => paint(c, p, line));
    this.painted = true;
    this.version++;
    return this;
  }
  stroke(style: Color | Paint = 0) {
    return this.finish(style, true);
  }
  fill(style: Color | Paint = 0xffffff) {
    return this.finish(style, false);
  }
  override getLocalBounds() {
    const b = this.points.rect(),
      p = this.pad;
    return new Rectangle(b.x - p, b.y - p, b.width + 2 * p, b.height + 2 * p);
  }
  draw(ctx: Context) {
    if (this.clip) {
      const { x, y, width, height } = this.clip;
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();
    }
    for (const op of this.ops) op(ctx);
  }
  override destroy(opts?: Parameters<Container['destroy']>[0]) {
    this.context.destroy();
    this.clear();
    super.destroy(opts);
  }
}
type Font = {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string | number;
  fill?: Color;
  letterSpacing?: number;
  lineHeight?: number;
  align?: string;
  stroke?: Paint;
  [key: string]: unknown;
};
export class TextStyle {
  constructor(readonly options: Font) {}
}
let measuring: Context | undefined;
export class Text extends Container {
  anchor = new Point();
  text: string;
  style: Font;
  resolution: number;
  constructor(opts: {
    text: string;
    style?: TextStyle | Font;
    resolution?: number;
    label?: string;
  }) {
    super({ label: opts.label });
    this.style =
      opts.style instanceof TextStyle ? opts.style.options : (opts.style ?? {});
    this.text = opts.text;
    this.resolution = opts.resolution ?? 1;
  }
  get lineHeight() {
    return this.style.lineHeight ?? (this.style.fontSize ?? 16) * 1.2;
  }
  private font(c: Context) {
    const s = this.style;
    c.font =
      (s.fontWeight ?? 'normal') +
      ' ' +
      (s.fontSize ?? 16) +
      'px ' +
      (s.fontFamily ?? 'Arial');
    c.letterSpacing = (s.letterSpacing ?? 0) + 'px';
  }
  get width() {
    if (typeof document === 'undefined')
      return this.text.length * this.lineHeight * 0.5;
    const ctx = (measuring ??= document
      .createElement('canvas')
      .getContext('2d')!);
    if (!ctx) return this.text.length * this.lineHeight * 0.5;
    this.font(ctx);
    return Math.max(
      ...this.text.split('\n').map((l) => ctx.measureText(l).width),
    );
  }
  get height() {
    return this.lineHeight * this.text.split('\n').length;
  }
  override getLocalBounds() {
    const w = this.width,
      h = this.height;
    return new Rectangle(-this.anchor.x * w, -this.anchor.y * h, w, h);
  }
  draw(c: Context) {
    this.font(c);
    const b = this.getLocalBounds(),
      s = this.style;
    c.fillStyle = css(s.fill ?? 0);
    c.textBaseline = 'middle';
    c.textAlign =
      s.align === 'center' ? 'center' : s.align === 'right' ? 'right' : 'left';
    const x =
      b.x +
      (c.textAlign === 'center'
        ? b.width / 2
        : c.textAlign === 'right'
          ? b.width
          : 0);
    this.text.split('\n').forEach((l, i) => {
      const y = b.y + (i + 0.5) * this.lineHeight;
      if (s.stroke) {
        c.lineWidth = s.stroke.width ?? 1;
        c.strokeStyle = css(s.stroke.color);
        c.strokeText(l, x, y);
      }
      c.fillText(l, x, y);
    });
  }
}
