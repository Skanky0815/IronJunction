export type Pen = CanvasRenderingContext2D;

export function path(ctx: Pen, d: string, width = 0) {
  const shape = new Path2D(d);
  if (!width) ctx.fill(shape);
  else {
    ctx.lineWidth = width;
    ctx.stroke(shape);
  }
}

export function text(
  ctx: Pen,
  label: string,
  x: number,
  y: number,
  size: number,
  width: number,
) {
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(label, x, y, width);
}

export function dot(ctx: Pen, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function mirror(ctx: Pen, draw: (ctx: Pen) => void) {
  ctx.save();
  draw(ctx);
  ctx.translate(120, 0);
  ctx.scale(-1, 1);
  draw(ctx);
  ctx.restore();
}

export function enamel(ctx: Pen, height: number, border = false) {
  ctx.beginPath();
  ctx.roundRect(2, 2, 116, height - 4, 9);
  ctx.lineWidth = 3;
  if (border) ctx.stroke();
  else ctx.fill();
}
