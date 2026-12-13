import { Container, Text } from '../rendering/scene';
import { createGroundBase, groundPiece } from '../rendering/ground-fringe';
import { GROUND_PIECES } from '../rendering/ground-plan';
import type { GroundKind } from '../rendering/ground-plan';
import type { Definition } from './asset-lab-catalogue';
import { drawTerrainObject, terrainCatalogue } from './asset-lab-terrain';
const names = {
  building: 'Werkshof · Sand/Kies',
  coal: 'Bekohlung · Kohlestaub',
  water: 'Wasserkran · feuchter Kies',
};
export function groundCatalogue(): Record<string, Definition> {
  return { ...terrainCatalogue(), ...materialCatalogue() };
}
function materialCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    (Object.keys(names) as GroundKind[]).flatMap((kind) => [
      [
        `ground-${kind}-matrix`,
        {
          label: `Boden · ${names[kind]} · Matrix`,
          prefix: 'M',
          category: 'scenery',
          object: { type: 'ground', variant: `${kind}:matrix` },
        },
      ],
      ...GROUND_PIECES.map(([id, label]) => [
        `ground-${kind}-${id}`,
        {
          label: `Boden · ${names[kind]} · ${id} ${label}`,
          prefix: 'P',
          category: 'scenery',
          object: { type: 'ground', variant: `${kind}:${id}` },
        },
      ]),
    ]),
  );
}
function label(
  layer: Container,
  text: string,
  x: number,
  y: number,
  size = 0.24,
) {
  const t = new Text({
    text,
    style: { fontFamily: 'Arial, sans-serif', fontSize: 24, fill: 0x273b2b },
  });
  t.scale.set(size / 24);
  t.position.set(x, y);
  layer.addChild(t);
}
export function drawGroundObject(layer: Container, variant: string) {
  if (variant.startsWith('terrain:')) return drawTerrainObject(layer, variant);
  const [material, id] = variant.split(':'),
    kind = material as GroundKind;
  if (id !== 'matrix') {
    const piece = GROUND_PIECES.find((p) => p[0] === id);
    if (piece) layer.addChild(groundPiece(kind, piece[2]));
    return;
  }
  label(layer, names[kind], -0.5, -1, 0.3);
  for (const [index, [code, , mask]] of GROUND_PIECES.entries()) {
    const x = index < 9 ? (index % 3) * 2 : (index - 9) * 1.6 - 0.4;
    const y = index < 9 ? Math.floor(index / 3) * 2 : 6;
    const tile = groundPiece(kind, mask);
    tile.position.set(x, y);
    layer.addChild(tile);
    label(layer, code, x, y + 1.05);
  }
  label(layer, 'Zusammengesetzt · L-Fläche', -0.5, 8, 0.24);
  layer.addChild(
    createGroundBase(
      [
        { x: 0, y: 9, w: 5, h: 2 },
        { x: 0, y: 11, w: 2, h: 1 },
      ],
      kind,
    ),
  );
}
