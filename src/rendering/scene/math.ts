export type XY = { x: number; y: number };
export class Point {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
  set(x = 0, y = x) {
    this.x = x;
    this.y = y;
    return this;
  }
  copyFrom(p: XY) {
    return this.set(p.x, p.y);
  }
}

export class Matrix {
  constructor(
    public a = 1,
    public b = 0,
    public c = 0,
    public d = 1,
    public tx = 0,
    public ty = 0,
  ) {}
  set(a: number, b: number, c: number, d: number, tx: number, ty: number) {
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.tx = tx;
    this.ty = ty;
    return this;
  }
  copyFrom(m: Matrix) {
    return this.set(m.a, m.b, m.c, m.d, m.tx, m.ty);
  }
  prepend(m: Matrix) {
    const { a, b, c, d, tx, ty } = this;
    return this.set(
      m.a * a + m.c * b,
      m.b * a + m.d * b,
      m.a * c + m.c * d,
      m.b * c + m.d * d,
      m.a * tx + m.c * ty + m.tx,
      m.b * tx + m.d * ty + m.ty,
    );
  }
  invert() {
    const { a, b, c, d, tx, ty } = this,
      det = a * d - b * c;
    return this.set(
      d / det,
      -b / det,
      -c / det,
      a / det,
      (c * ty - d * tx) / det,
      (b * tx - a * ty) / det,
    );
  }
  apply({ x, y }: XY) {
    return new Point(
      this.a * x + this.c * y + this.tx,
      this.b * x + this.d * y + this.ty,
    );
  }
  applyInverse(p: XY) {
    return new Matrix().copyFrom(this).invert().apply(p);
  }
}
export class Rectangle {
  constructor(
    public x = 0,
    public y = 0,
    public width = 0,
    public height = 0,
  ) {}
  clone() {
    return new Rectangle(this.x, this.y, this.width, this.height);
  }
  get minX() {
    return this.x;
  }
  get minY() {
    return this.y;
  }
  get maxX() {
    return this.x + this.width;
  }
  get maxY() {
    return this.y + this.height;
  }
  get rectangle() {
    return this;
  }
  containsPoint(x: number, y: number) {
    return x >= this.x && x <= this.maxX && y >= this.y && y <= this.maxY;
  }
}
export class Bounds {
  left = Infinity;
  top = Infinity;
  right = -Infinity;
  bottom = -Infinity;
  point(x: number, y: number, pad = 0) {
    this.left = Math.min(x - pad, this.left);
    this.top = Math.min(y - pad, this.top);
    this.right = Math.max(x + pad, this.right);
    this.bottom = Math.max(y + pad, this.bottom);
  }
  add(r: Rectangle, m: Matrix) {
    for (const x of [r.x, r.maxX])
      for (const y of [r.y, r.maxY])
        this.point(m.a * x + m.c * y + m.tx, m.b * x + m.d * y + m.ty);
  }
  rect() {
    return this.left === Infinity
      ? new Rectangle()
      : new Rectangle(
          this.left,
          this.top,
          this.right - this.left,
          this.bottom - this.top,
        );
  }
}
