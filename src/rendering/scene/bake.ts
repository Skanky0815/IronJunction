import { Graphics, Text } from './graphics';
import { Container } from './node';
import { Sprite, Texture, TilingSprite } from './texture';
import type { Rectangle } from './math';
type Ctx = CanvasRenderingContext2D;
type ImageSource = NonNullable<Texture['source']['image']>;
const variants = new WeakMap<ImageSource, Map<number, HTMLCanvasElement>>();
function tinted(image: ImageSource, color: number) {
  if (color === 0xffffff) return image;
  const cache = variants.get(image) ?? new Map<number, HTMLCanvasElement>();
  const found = cache.get(color);
  if (found) return found;
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(image, 0, 0);
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] *= (color >> 16) / 255;
    pixels.data[i + 1] *= ((color >> 8) & 255) / 255;
    pixels.data[i + 2] *= (color & 255) / 255;
  }
  c.putImageData(pixels, 0, 0);
  if (cache.size >= 16) cache.delete(cache.keys().next().value!);
  cache.set(color, canvas);
  variants.set(image, cache);
  return canvas;
}
function sprite(c: Ctx, n: Sprite) {
  const { frame: f, source: s } = n.texture,
    b = n.getLocalBounds(),
    r = s.resolution;
  if (!s.image) return;
  if (n instanceof TilingSprite) {
    c.scale(n.tileScale.x, n.tileScale.y);
    c.fillStyle = c.createPattern(s.image, 'repeat')!;
    c.fillRect(0, 0, b.width / n.tileScale.x, b.height / n.tileScale.y);
  } else
    c.drawImage(
      tinted(s.image, n.tint),
      f.x * r,
      f.y * r,
      f.width * r,
      f.height * r,
      b.x,
      b.y,
      b.width,
      b.height,
    );
}
export function paintTree(c: Ctx, node: Container, root = true) {
  if (!node.isRenderable) return;
  c.save();
  if (!root) {
    const m = node.transform();
    c.transform(m.a, m.b, m.c, m.d, m.tx, m.ty);
    c.globalAlpha *= node.alpha;
  }
  if (node instanceof Graphics || node instanceof Text) node.draw(c);
  else if (node instanceof Sprite) sprite(c, node);
  for (const child of node.children) paintTree(c, child, false);
  c.restore();
}
type Bake = {
  target: Container;
  frame: Rectangle;
  resolution: number;
  antialias?: boolean;
  clearColor?: number[];
  textureSourceOptions?: {
    scaleMode?: string;
    autoGenerateMipmaps?: boolean;
    addressMode?: string;
  };
};
export function drawCanvas({ target, frame: f, resolution: r }: Bake) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(f.width * r));
  canvas.height = Math.max(1, Math.ceil(f.height * r));
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  c.setTransform(r, 0, 0, r, -f.x * r, -f.y * r);
  paintTree(c, target);
  return canvas;
}
export function generateTexture(options: Bake) {
  const texture = Texture.from(drawCanvas(options), options.resolution);
  const opts = options.textureSourceOptions;
  texture.source.autoGenerateMipmaps = !!opts?.autoGenerateMipmaps;
  texture.source.style.addressMode = opts?.addressMode ?? 'clamp-to-edge';
  return texture;
}
export const extract = {
  base64: (opts: Bake & { format: string; quality: number }) =>
    drawCanvas(opts).toDataURL('image/' + opts.format, opts.quality),
};
