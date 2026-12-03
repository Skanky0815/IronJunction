import { createGroundBase } from './ground-fringe';
import { loadGroundTiles } from './ground-tiles';
import { Assets, Container, Sprite, Texture, Rectangle } from 'pixi.js';

type SceneryKey = 'interlocking' | 'sawmill' | 'quarry';
type SceneryArtwork = Record<SceneryKey, Texture | null>;
const frames: Record<
  SceneryKey,
  { x: number; y: number; width: number; height: number }
> = {
  interlocking: { x: 106, y: 166, width: 1271, height: 724 },
  sawmill: { x: 108, y: 126, width: 1845, height: 547 },
  quarry: { x: 71, y: 113, width: 1949, height: 540 },
};
let pending: Promise<SceneryArtwork> | undefined;

export function loadSceneryArtwork(): Promise<SceneryArtwork> {
  pending ??= (async () => {
    const urls: Record<SceneryKey, string> = {
      interlocking: new URL(
        './assets/interlocking-top@0.61x.webp',
        import.meta.url,
      ).href,
      sawmill: new URL('./assets/sawmill-top.webp', import.meta.url).href,
      quarry: new URL('./assets/quarry-top.webp', import.meta.url).href,
    };
    const entries = await Promise.all(
      (Object.keys(urls) as SceneryKey[]).map(async (key) => {
        const texture = await Assets.load<Texture>(urls[key]).catch(() => null);
        const f = frames[key];
        return [
          key,
          texture
            ? new Texture({
                source: texture.source,
                frame: new Rectangle(f.x, f.y, f.width, f.height),
              })
            : null,
        ] as const;
      }),
    );
    await loadGroundTiles();
    return Object.fromEntries(entries) as SceneryArtwork;
  })();
  return pending;
}

export function addSceneryArtwork(
  layer: Container,
  artwork: SceneryArtwork,
  key: SceneryKey,
  x: number,
  y: number,
  width: number,
  height: number,
): boolean {
  const ground = createGroundBase([{ x, y, w: width, h: height }], 'building');
  layer.addChild(ground);
  const texture = artwork[key];
  if (!texture) return false;
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.position.set(x + width / 2, y + height / 2);
  sprite.scale.set(Math.min(width / texture.width, height / texture.height));
  layer.addChild(sprite);
  return true;
}
