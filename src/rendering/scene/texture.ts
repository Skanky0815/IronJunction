import * as T from 'three';
import { Resource, Container } from './node';
import { Point, Rectangle } from './math';
let uid = 1;
type Pixels = Uint8Array | Uint8ClampedArray | Float32Array;
type Image = HTMLImageElement | HTMLCanvasElement | ImageBitmap;
type Source = {
  width: number;
  height: number;
  resource?: Image | Pixels;
  format?: string;
  scaleMode?: string;
  alphaMode?: string;
  autoGenerateMipmaps?: boolean;
  mipmapFilter?: string;
  maxAnisotropy?: number;
  resolution?: number;
};
export class TextureSource extends Resource {
  uid = uid++;
  style = {
    addressMode: 'clamp-to-edge',
    scaleMode: 'linear',
    mipmapFilter: 'linear',
  };
  autoGenerateMipmaps = false;
  private uploaded?: T.Texture;
  constructor(private opts: Source) {
    super();
    this.style.scaleMode = opts.scaleMode ?? 'linear';
    this.autoGenerateMipmaps = !!opts.autoGenerateMipmaps;
  }
  get scaleMode() {
    return this.style.scaleMode;
  }
  get format() {
    return this.opts.format ?? 'rgba8unorm';
  }
  get resource() {
    return this.opts.resource;
  }
  get resolution() {
    return this.opts.resolution ?? 1;
  }
  get pixelWidth() {
    return this.opts.width;
  }
  get pixelHeight() {
    return this.opts.height;
  }
  get width() {
    return this.pixelWidth / this.resolution;
  }
  get height() {
    return this.pixelHeight / this.resolution;
  }
  get image() {
    return this.resource && !ArrayBuffer.isView(this.resource)
      ? this.resource
      : null;
  }
  private build() {
    const data = this.resource,
      image = this.image;
    const pixels = data && ArrayBuffer.isView(data) ? data : new Uint8Array(4);
    const texture = image
      ? new T.Texture(image)
      : new T.DataTexture(
          pixels,
          this.pixelWidth,
          this.pixelHeight,
          this.format === 'r8unorm' ? T.RedFormat : T.RGBAFormat,
          this.format === 'rgba32float' ? T.FloatType : T.UnsignedByteType,
        );
    texture.flipY = false;
    texture.premultiplyAlpha =
      !!image && this.opts.alphaMode !== 'no-premultiply-alpha';
    texture.anisotropy = this.opts.maxAnisotropy ?? 1;
    texture.unpackAlignment = 1;
    return texture;
  }
  get native() {
    if (!this.uploaded) {
      this.uploaded = this.build();
      this.update();
    }
    return this.uploaded;
  }
  update() {
    const t = this.uploaded;
    if (!t) return;
    const nearest = this.style.scaleMode === 'nearest';
    t.generateMipmaps = this.autoGenerateMipmaps;
    t.magFilter = nearest ? T.NearestFilter : T.LinearFilter;
    t.minFilter = this.autoGenerateMipmaps
      ? T.LinearMipmapLinearFilter
      : t.magFilter;
    t.wrapS = t.wrapT =
      this.style.addressMode === 'repeat'
        ? T.RepeatWrapping
        : T.ClampToEdgeWrapping;
    t.needsUpdate = true;
  }
  updateMipmaps() {
    this.update();
  }
  override destroy() {
    this.uploaded?.dispose();
    super.destroy();
  }
}
export class BufferImageSource extends TextureSource {}
export class Texture extends Resource {
  static EMPTY = new Texture({
    source: new TextureSource({ width: 1, height: 1 }),
  });
  static WHITE = new Texture({
    source: new TextureSource({
      width: 1,
      height: 1,
      resource: new Uint8Array(4).fill(255),
    }),
  });
  uid = uid++;
  source: TextureSource;
  frame: Rectangle;
  constructor({ source, frame }: { source: TextureSource; frame?: Rectangle }) {
    super();
    this.source = source;
    this.frame = frame ?? new Rectangle(0, 0, source.width, source.height);
  }
  get width() {
    return this.frame.width;
  }
  get height() {
    return this.frame.height;
  }
  static from(resource: Image, resolution = 1) {
    return new Texture({
      source: new TextureSource({
        resource,
        width: resource.width,
        height: resource.height,
        resolution,
      }),
    });
  }
  override destroy(source = false) {
    if (source) this.source.destroy();
    super.destroy();
  }
}
const images = new Map<string, Promise<Texture>>();
async function load(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const scale = Number(url.match(/@([\d.]+)x[.-]/)?.[1] ?? 1);
  return Texture.from(image, scale);
}
export const Assets = {
  load<T extends Texture = Texture>(url: string) {
    const promise = images.get(url) ?? load(url);
    images.set(url, promise);
    return promise as Promise<T>;
  },
};
export class Sprite extends Container {
  anchor = new Point();
  constructor(public texture: Texture) {
    super();
  }
  get width() {
    return this.texture.width * Math.abs(this.scale.x);
  }
  set width(w: number) {
    this.scale.x = w / this.texture.width;
  }
  get height() {
    return this.texture.height * Math.abs(this.scale.y);
  }
  set height(h: number) {
    this.scale.y = h / this.texture.height;
  }
  setSize(w: number, h = w) {
    this.width = w;
    this.height = h;
  }
  override getLocalBounds() {
    const { width: w, height: h } = this.texture;
    return new Rectangle(-this.anchor.x * w, -this.anchor.y * h, w, h);
  }
}
export class TilingSprite extends Sprite {
  tileScale = new Point(1, 1);
  constructor(
    private tile: { texture: Texture; width: number; height: number },
  ) {
    super(tile.texture);
  }
  override getLocalBounds() {
    return new Rectangle(0, 0, this.tile.width, this.tile.height);
  }
}
