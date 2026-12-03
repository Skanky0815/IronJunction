import { Assets, Matrix, Texture } from 'pixi.js';
import type { Graphics } from 'pixi.js';

let texture: Texture | null = null;
let pending: Promise<void> | undefined;
export const forestFloorReady = () => texture !== null;
export function loadForestFloor(): Promise<void> {
  pending ??= Assets.load<Texture>(
    new URL('./assets/trees/woodland-floor@0.102x.webp', import.meta.url).href,
  )
    .then((loaded) => {
      texture = loaded;
      texture.source.style.addressMode = 'repeat';
      texture.source.style.scaleMode = 'linear';
      texture.source.autoGenerateMipmaps = true;
    })
    .catch(() => undefined);
  return pending;
}
export function drawWoodlandFloor(
  g: Graphics,
  x: number,
  y: number,
  scale: number,
  yaw: number,
) {
  g.poly(floorOutline(x, y, scale * 1.08, yaw)).fill({
    color: 0x7a8059,
    alpha: 0.18,
  });
  g.poly(floorOutline(x, y, scale, yaw)).fill({ color: 0x756344, alpha: 0.4 });
  g.poly(floorOutline(x, y, scale * 0.88, yaw));
  if (!texture) {
    g.fill({ color: 0x77704e, alpha: 0.72 });
    return;
  }
  g.fill({
    texture,
    color: 0xffffff,
    alpha: 0.74,
    textureSpace: 'global',
    matrix: new Matrix(2 / texture.width, 0, 0, 2 / texture.height, 0, 0),
  });
}
export function floorOutline(x: number, y: number, scale: number, yaw: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    const r = 1 + 0.04 * Math.sin(i * 2.7 + x * 0.01 + y * 0.02);
    const px = Math.cos(a) * 10.2 * scale * r,
      py = Math.sin(a) * 7 * scale * r;
    return [
      x + px * Math.cos(yaw) - py * Math.sin(yaw),
      y + px * Math.sin(yaw) + py * Math.cos(yaw),
    ];
  }).flat();
}
