import { Assets, Container, Sprite, Texture } from 'pixi.js';

export const TREE_DIAMETERS = { oak: 9, linden: 7, spruce: 5 } as const;
export type TreeKind = keyof typeof TREE_DIAMETERS;
const TREE_ANCHORS: Record<TreeKind, { x: number; y: number }> = {
  oak: { x: 0.48, y: 0.91 },
  linden: { x: 0.49, y: 0.96 },
  spruce: { x: 0.49, y: 0.92 },
};
export type TreeArtwork = Record<TreeKind, Texture | null>;
let pending: Promise<TreeArtwork> | undefined;

export function loadTreeArtwork(): Promise<TreeArtwork> {
  pending ??= (async () => {
    const urls: Record<TreeKind, string> = {
      oak: new URL('./assets/trees/oak-oblique@0.56x.webp', import.meta.url)
        .href,
      linden: new URL(
        './assets/trees/linden-oblique@0.43x.webp',
        import.meta.url,
      ).href,
      spruce: new URL(
        './assets/trees/spruce-oblique@0.31x.webp',
        import.meta.url,
      ).href,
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
  sprite.anchor.set(TREE_ANCHORS[kind].x, TREE_ANCHORS[kind].y);
  sprite.zIndex = y;
  sprite.eventMode = 'none';
  sprite.position.set(x, y);
  sprite.scale.set(
    (TREE_DIAMETERS[kind] * sizeVariation) /
      Math.max(texture.width, texture.height),
  );
  layer.addChild(sprite);
  return true;
}

export function updateTreeVisibility(
  layer: Container,
  viewport: { left: number; top: number; right: number; bottom: number },
): number {
  let visible = 0;
  for (const child of layer.children) {
    if (!(child instanceof Sprite)) continue;
    const width = child.texture.width * child.scale.x;
    const height = child.texture.height * child.scale.y;
    const left = child.x - child.anchor.x * width;
    const top = child.y - child.anchor.y * height;
    child.visible =
      left <= viewport.right &&
      left + width >= viewport.left &&
      top <= viewport.bottom &&
      top + height >= viewport.top;
    if (child.visible) visible++;
  }
  return visible;
}

let pendingTop: Promise<TreeArtwork> | undefined;
export function loadTopTreeArtwork(): Promise<TreeArtwork> {
  pendingTop ??= (async () => {
    const urls: Record<TreeKind, string> = {
      oak: new URL('./assets/trees/oak-top@0.459x.webp', import.meta.url).href,
      linden: new URL('./assets/trees/linden-top@0.357x.webp', import.meta.url)
        .href,
      spruce: new URL('./assets/trees/spruce-top@0.255x.webp', import.meta.url)
        .href,
    };
    const entries = await Promise.all(
      (Object.keys(urls) as TreeKind[]).map(
        async (kind) =>
          [
            kind,
            await Assets.load<Texture>(urls[kind]).catch(() => null),
          ] as const,
      ),
    );
    return Object.fromEntries(entries) as TreeArtwork;
  })();
  return pendingTop;
}
