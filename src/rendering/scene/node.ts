import { Bounds, Matrix, Point, Rectangle } from './math';
export class Resource {
  destroyed = false;
  private cleanup?: Set<() => void>;
  once(event: 'destroy' | 'destroyed', fn: () => void) {
    if (event === 'destroy' || event === 'destroyed')
      (this.cleanup ??= new Set()).add(fn);
    return this;
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.cleanup?.forEach((fn) => fn());
    this.cleanup = undefined;
  }
}
export type Disposal = {
  children?: boolean;
  context?: boolean;
  texture?: boolean;
  textureSource?: boolean;
};
type Options = {
  label?: string;
  sortableChildren?: boolean;
  visible?: boolean;
};
export class Container extends Resource {
  parent: Container | null = null;
  children: Container[] = [];
  position = new Point();
  pivot = new Point();
  scale = new Point(1, 1);
  rotation = 0;
  tint = 0xffffff;
  alpha = 1;
  visible = true;
  renderable = true;
  label = '';
  zIndex = 0;
  sortableChildren = false;
  boundsArea?: Rectangle;
  localTransform = new Matrix();
  groupTransform = new Matrix();
  private affine?: Matrix;
  cacheResolution = 0;
  revision = 0;
  updateCacheTexture() {
    this.revision++;
  }
  constructor(opts: Options = {}) {
    super();
    this.label = opts.label ?? '';
    this.sortableChildren = !!opts.sortableChildren;
    this.visible = opts.visible ?? true;
  }
  get worldTint(): number {
    const parent = this.parent?.worldTint ?? 0xffffff;
    if (parent === 0xffffff) return this.tint;
    if (this.tint === 0xffffff) return parent;
    const channel = (shift: number) =>
      Math.round(
        (((parent >> shift) & 255) * ((this.tint >> shift) & 255)) / 255,
      );
    return channel(16) * 65536 + channel(8) * 256 + channel(0);
  }
  get worldAlpha(): number {
    return this.alpha * (this.parent?.worldAlpha ?? 1);
  }
  get x() {
    return this.position.x;
  }
  set x(x: number) {
    this.position.x = x;
  }
  get y() {
    return this.position.y;
  }
  set y(y: number) {
    this.position.y = y;
  }
  get isRenderable() {
    return this.visible && this.renderable && !this.destroyed;
  }
  setFromMatrix(m: Matrix) {
    this.affine = new Matrix().copyFrom(m);
    this.position.set(m.tx, m.ty);
    return this;
  }
  transform() {
    const { rotation: r, scale: s, pivot: p, affine: m } = this;
    const cos = r ? Math.cos(r) : 1,
      sin = r ? Math.sin(r) : 0;
    const a = (m?.a ?? cos) * s.x,
      b = (m?.b ?? sin) * s.x,
      c = (m?.c ?? -sin) * s.y,
      d = (m?.d ?? cos) * s.y;
    return this.localTransform.set(
      a,
      b,
      c,
      d,
      this.x - a * p.x - c * p.y,
      this.y - b * p.x - d * p.y,
    );
  }
  addChild<T extends Container>(first: T, ...rest: Container[]): T;
  addChild(...nodes: Container[]): Container;
  addChild(...nodes: Container[]) {
    for (const node of nodes) this.addChildAt(node, this.children.length);
    return nodes[0];
  }
  addChildAt<T extends Container>(child: T, index: number) {
    child.parent?.removeChild(child);
    this.children.splice(index, 0, child);
    child.parent = this;
    return child;
  }
  getChildAt(i: number) {
    return this.children[i];
  }
  getChildIndex(child: Container) {
    return this.children.indexOf(child);
  }
  getChildByLabel(label: string, deep = false): Container | null {
    for (const child of this.children) {
      if (child.label === label) return child;
      const match = deep && child.getChildByLabel(label, true);
      if (match) return match;
    }
    return null;
  }
  removeChild<T extends Container>(child: T) {
    const i = this.children.indexOf(child);
    if (i >= 0) {
      this.children.splice(i, 1);
      child.parent = null;
    }
    return child;
  }
  removeChildren() {
    const out = this.children.splice(0);
    for (const node of out) node.parent = null;
    return out;
  }
  cacheAsTexture(opts: false | { resolution: number; antialias: boolean }) {
    this.cacheResolution = opts ? opts.resolution : 0;
    this.revision++;
  }
  getLocalBounds(): Rectangle {
    if (this.boundsArea) return this.boundsArea;
    const bounds = new Bounds();
    for (const child of this.children)
      if (child.isRenderable)
        bounds.add(child.getLocalBounds(), child.transform());
    return bounds.rect();
  }
  getBounds() {
    const m = new Matrix().copyFrom(this.transform()),
      bounds = new Bounds();
    for (let n = this.parent; n; n = n.parent) m.prepend(n.transform());
    bounds.add(this.getLocalBounds(), m);
    return bounds.rect();
  }
  override destroy(opts: Disposal | boolean = {}) {
    if (this.destroyed) return;
    this.parent?.removeChild(this);
    const nodes = this.removeChildren();
    if (opts === true || (opts && opts.children))
      for (const child of nodes) child.destroy(opts);
    super.destroy();
  }
}
export class RenderContainer extends Container {
  render: () => void;
  constructor({ render }: { render: () => void }) {
    super();
    this.render = render;
  }
}
