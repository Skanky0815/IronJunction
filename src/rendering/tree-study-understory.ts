import { viewDepth } from './modular/assembly';
import { Graphics, Assets, Container, Sprite, Texture } from './scene';
import { ModelLayer } from './model-layer';
import { point, project, transform } from './modular/assembly';
import { placeAssembly } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { branchCurve, taperedBranch } from './tree-study-branches';
import { createTreeStudy } from './tree-study-drawing';

export type UnderstoryKind = 'hazel' | 'bramble' | 'sapling';
const textures: Partial<Record<UnderstoryKind, Texture>> = {};
export const shrubTexture = (kind: UnderstoryKind) => textures[kind];
const urls = {
  hazel: new URL(
    './assets/trees/hazel-foliage-study@0.0625x.webp',
    import.meta.url,
  ).href,
  bramble: new URL(
    './assets/trees/bramble-foliage-study@0.0625x.webp',
    import.meta.url,
  ).href,
};
let pending: Promise<void> | undefined;
export function loadUnderstoryStudy(): Promise<void> {
  pending ??= Promise.all(
    (Object.keys(urls) as (keyof typeof urls)[]).map(async (kind) => {
      const texture = await Assets.load<Texture>(urls[kind]).catch(() => null);
      if (!texture) return;
      texture.source.style.scaleMode = 'linear';
      texture.source.autoGenerateMipmaps = true;
      textures[kind] = texture;
    }),
  ).then(() => undefined);
  return pending;
}
export const understoryTexture = (kind: UnderstoryKind) =>
  textures[kind] ?? null;
export function shoots(kind: UnderstoryKind) {
  return Array.from({ length: kind === 'hazel' ? 5 : 7 }, (_, i) => {
    const a = i * 2.399963;
    const r =
      kind === 'hazel' ? 0.65 + 0.2 * Math.sin(i) : 1.15 + 0.3 * Math.sin(i);
    const tip = point(
      Math.cos(a) * r,
      Math.sin(a) * r,
      kind === 'hazel'
        ? 1.9 + 0.3 * Math.cos(i * 1.7)
        : 0.45 + 0.2 * Math.cos(i),
    );
    const start = point(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0);
    const bend = point(
      tip.x * 0.25,
      tip.y * 0.25,
      kind === 'hazel' ? 1.1 : 1.2,
    );
    return branchCurve(start, bend, tip);
  });
}
export function createUnderstoryStudy(yaw: number, kind: UnderstoryKind) {
  if (kind === 'sapling') {
    const tree = createTreeStudy(yaw, false, 'beech');
    tree.scale.set(0.23);
    return tree;
  }
  const root = new Container(),
    g = new ModelLayer();
  const paths = shoots(kind);
  paintAssemblyParts(g, shrubParts(paths, yaw, kind));
  root.addChild(g);
  addShrubLeaves(root, paths, yaw, kind);
  root.label = `tree-study:${kind}:non-final`;
  return root;
}
function shrubParts(
  paths: ReturnType<typeof shoots>,
  yaw: number,
  kind: UnderstoryKind,
) {
  return placeAssembly(
    {
      id: kind,
      parts: [
        {
          id: 'shoots',
          origin: point(),
          yaw,
          shapes: paths.flatMap((path) =>
            taperedBranch(path, kind === 'hazel' ? 0.032 : 0.012),
          ),
        },
      ],
    },
    {},
  );
}
function addShrubLeaves(
  root: Container,
  paths: ReturnType<typeof shoots>,
  yaw: number,
  kind: UnderstoryKind,
) {
  const texture = textures[kind];
  const centers = paths.flatMap((path) =>
    path.slice(2).map((p) => transform(p, point(), yaw)),
  );
  centers.sort((a, b) => viewDepth(a) - viewDepth(b));
  for (const [i, center] of centers.entries()) {
    root.addChild(shrubLeaf(texture, project(center), i, kind));
  }
}
function shrubLeaf(
  texture: Texture | undefined,
  p: { x: number; y: number },
  i: number,
  kind: UnderstoryKind,
) {
  const size = 1.2 + 0.12 * Math.sin(i * 1.7);
  if (!texture)
    return new Graphics()
      .ellipse(p.x, p.y, size * 0.4, size * 0.26)
      .fill(0x647944);
  const leaf = new Sprite(texture);
  leaf.anchor.set(0.5);
  leaf.position.set(p.x, p.y);
  leaf.scale.set(size / texture.width, (size * 0.75) / texture.height);
  leaf.rotation = 0.3 * Math.sin(i);
  leaf.tint = kind === 'hazel' ? 0xd9e1c4 : 0xc3cfb2;
  return leaf;
}
