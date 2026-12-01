import { Assets, Container, Sprite, Texture } from 'pixi.js';

export const TREE_DIAMETERS = { oak: 9, linden: 7, spruce: 5 } as const;
export type TreeKind = keyof typeof TREE_DIAMETERS;
export type TreeArtwork = Record<TreeKind, Texture | null>;
let pending: Promise<TreeArtwork> | undefined;

export function loadTreeArtwork(): Promise<TreeArtwork> {
  pending ??= (async () => {
    const urls: Record<TreeKind, string> = {
      oak: new URL('./assets/trees/oak-top.png', import.meta.url).href,
      linden: new URL('./assets/trees/linden-top.png', import.meta.url).href,
      spruce: new URL('./assets/trees/spruce-top.png', import.meta.url).href,
    };
    const entries = await Promise.all(
      (Object.keys(urls) as TreeKind[]).map(async (key) => {
        const texture = await Assets.load<Texture>(urls[key]).catch(() => null);
        if (texture) texture.source.style.scaleMode = 'linear';
        return [key, texture] as const;
      }),
    );
    return Object.fromEntries(entries) as TreeArtwork;
  })();
  return pending;
}

export function addTreeArtwork(
  layer: Container,
  artwork: TreeArtwork,
  kind: TreeKind,
  x: number,
  y: number,
  sizeVariation: number,
): boolean {
  const texture = artwork[kind];
  if (!texture) return false;
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.position.set(x, y);
  sprite.scale.set(
    (TREE_DIAMETERS[kind] * sizeVariation) /
      Math.max(texture.width, texture.height),
  );
  layer.addChild(sprite);
  return true;
}
