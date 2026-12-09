import { viewDepth } from './modular/assembly';
import { Assets, Container, Sprite, Texture } from 'pixi.js';
import { point, project, transform } from './modular/assembly';
import { speciesCrowns } from './tree-study-model';
import type { TreeStudySpecies } from './tree-study-model';
import { spruceNeedleCards } from './tree-study-needles';

const textures: Partial<Record<TreeStudySpecies, Texture>> = {};
const urls: Record<TreeStudySpecies, string> = {
  oak: new URL('./assets/trees/oak-foliage-study@0.1x.webp', import.meta.url)
    .href,
  maple: new URL(
    './assets/trees/maple-foliage-study@0.1x.webp',
    import.meta.url,
  ).href,
  beech: new URL(
    './assets/trees/beech-foliage-study@0.1x.webp',
    import.meta.url,
  ).href,
  birch: new URL(
    './assets/trees/birch-foliage-refined@0.0875x.webp',
    import.meta.url,
  ).href,
  spruce: new URL(
    './assets/trees/spruce-foliage-study@0.0714x.webp',
    import.meta.url,
  ).href,
};
let pending: Promise<void> | undefined;
export function loadTreeStudyFoliage(): Promise<void> {
  pending ??= Promise.all(
    (Object.keys(urls) as TreeStudySpecies[]).map(async (species) => {
      const texture = await Assets.load<Texture>(urls[species]).catch(
        () => null,
      );
      if (!texture) return;
      texture.source.style.scaleMode = 'linear';
      texture.source.autoGenerateMipmaps = true;
      textures[species] = texture;
    }),
  ).then(() => undefined);
  return pending;
}
export const treeFoliageTexture = (species: TreeStudySpecies = 'oak') =>
  textures[species] ?? null;
export const hasTreeStudyFoliage = (species: TreeStudySpecies = 'oak') =>
  !!textures[species];

function leafCards(species: TreeStudySpecies) {
  if (species === 'spruce') return spruceNeedleCards(speciesCrowns(species));
  const count = species === 'birch' ? 3 : 5;
  return speciesCrowns(species).flatMap((c) =>
    Array.from({ length: count }, (_, i) => {
      const z = 1 - (2 * (i + 0.5)) / count;
      const a = i * 2.399963 + c.seed;
      const r = Math.sqrt(1 - z * z) * 0.66;
      return {
        center: point(
          c.center.x + c.radius.x * r * Math.cos(a),
          c.center.y + c.radius.y * r * Math.sin(a),
          c.center.z + c.radius.z * z * 0.66,
        ),
        angle: a,
        direction: null,
        size: Math.max(c.radius.x, c.radius.y) * (0.95 + (i % 3) * 0.08),
        aspect: 0.82,
        light: 0.83 + (0.17 * (z + 1)) / 2,
      };
    }),
  );
}
type LeafCard = ReturnType<typeof leafCards>[number];
function cardSprite(
  card: LeafCard,
  yaw: number,
  autumn: boolean,
  texture: Texture,
) {
  const sprite = new Sprite(texture);
  const center = project(transform(card.center, point(), yaw));
  const flip =
    card.direction && transform(card.direction, point(), yaw).x < 0 ? -1 : 1;
  sprite.anchor.set(0.5);
  sprite.position.set(center.x, center.y);
  sprite.scale.set(
    (flip * card.size) / texture.width,
    (card.size * card.aspect) / texture.height,
  );
  sprite.rotation = cardRotation(card, yaw);
  const tint = autumn
    ? [0xe8c299, 0xe0b886, 0xd7c49c, 0xa8b28a][Math.floor(card.angle) % 4]
    : 0xffffff;
  const channel = (shift: number) =>
    Math.round(((tint >> shift) & 255) * card.light);
  sprite.tint = channel(16) * 65536 + channel(8) * 256 + channel(0);
  sprite.eventMode = 'none';
  return sprite;
}
function cardRotation(card: LeafCard, yaw: number) {
  if (!card.direction) return 0.22 * Math.sin(card.angle);
  const direction = project(transform(card.direction, point(), yaw));
  const angle = Math.atan(Math.tan(Math.atan2(direction.y, direction.x)));
  return Math.max(-0.35, Math.min(0.35, angle));
}
const depth = viewDepth;
export function addTreeStudyFoliage(
  root: Container,
  yaw: number,
  autumn = false,
  species: TreeStudySpecies = 'oak',
) {
  const texture = textures[species];
  if (!texture) return;
  const cards = leafCards(species).map((card) => ({
    card,
    depth: depth(transform(card.center, point(), yaw)),
  }));
  cards.sort((a, b) => a.depth - b.depth);
  for (const { card } of cards)
    root.addChild(cardSprite(card, yaw, autumn, texture));
}
