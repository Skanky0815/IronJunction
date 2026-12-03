import { Container, Graphics, Sprite, TilingSprite } from 'pixi.js';
import { groundPlan } from './ground-plan';
import type { GroundCell, GroundKind, GroundRect } from './ground-plan';
import { groundTiles } from './ground-tiles';
export type { GroundRect } from './ground-plan';
const colors = { building: 0x978b70, coal: 0x656051, water: 0x7d7f6c };
export function groundPiece(kind: GroundKind, mask: number) {
  const texture = groundTiles(kind)?.edges[mask];
  if (texture) {
    const sprite = new Sprite(texture);
    sprite.width = sprite.height = 1;
    return sprite;
  }
  const g = new Graphics();
  if (!mask) return g.rect(0, 0, 1, 1).fill(colors[kind]);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const u = (x + 0.5) / 8,
        v = (y + 0.5) / 8;
      const d = fallbackDistance(u, v, mask);
      if (d < 0.7)
        g.rect(x / 8, y / 8, 0.125, 0.125).fill({
          color: colors[kind],
          alpha: (1 - d / 0.7) ** 2,
        });
    }
  return g;
}
function fallbackDistance(x: number, y: number, mask: number) {
  const boxes = [
    [0, -1, 1],
    [1, 0, 2],
    [0, 1, 4],
    [-1, 0, 8],
    [-1, -1, 16],
    [1, -1, 32],
    [1, 1, 64],
    [-1, 1, 128],
  ];
  return Math.min(
    ...boxes
      .filter(([, , bit]) => mask & bit)
      .map(([nx, ny]) =>
        Math.hypot(
          Math.max(nx - x, 0, x - nx - 1),
          Math.max(ny - y, 0, y - ny - 1),
        ),
      ),
  );
}
function addCenters(layer: Container, cells: GroundCell[], kind: GroundKind) {
  const texture = groundTiles(kind)?.center;
  const rows = new Map<number, number[]>();
  for (const c of cells.filter((c) => !c.mask))
    rows.set(c.y, [...(rows.get(c.y) ?? []), c.x]);
  for (const [y, xs] of rows) {
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length;) {
      const x = xs[i];
      let end = i + 1;
      while (end < xs.length && xs[end] === xs[end - 1] + 1) end++;
      const width = end - i;
      const strip = texture
        ? new TilingSprite({ texture, width, height: 1 })
        : new Graphics().rect(0, 0, width, 1).fill(colors[kind]);
      if (strip instanceof TilingSprite) strip.tileScale.set(1 / 64);
      strip.position.set(x, y);
      layer.addChild(strip);
      i = end;
    }
  }
}
export function createGroundBase(rects: GroundRect[], kind: GroundKind) {
  const layer = new Container({ eventMode: 'none' }),
    cells = groundPlan(rects);
  addCenters(layer, cells, kind);
  for (const c of cells.filter((c) => c.mask)) {
    const tile = groundPiece(kind, c.mask);
    tile.position.set(c.x, c.y);
    layer.addChild(tile);
  }
  return layer;
}
export function coalGround(angle: number) {
  const ground = createGroundBase(
    [
      { x: -8.3, y: -6.8, w: 7.6, h: 6.2 },
      { x: -0.9, y: -5.1, w: 3.8, h: 1.8 },
      { x: -0.7, y: -0.7, w: 1.4, h: 1.4 },
    ],
    'coal',
  );
  ground.rotation = angle;
  return ground;
}
export const waterGround = () =>
  createGroundBase([{ x: -0.7, y: -0.7, w: 1.4, h: 1.4 }], 'water');
