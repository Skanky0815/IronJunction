import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { buildingWallRing } from './building-masonry';
import { blockPostOpenings } from './block-post-openings';
import { blockPostRoof, blockPostDrainage } from './block-post-roof';
import { blockPostGallery } from './block-post-gallery';

export const BLOCK_POST_SIZE = {
  width: 3.8,
  depth: 3.6,
  floor: 0.3,
  upperFloor: 3,
  eave: 6,
  ridge: 6.75,
};
export const BLOCK_POST_VARIANTS = {
  complete: 'Bauform A · flaches Satteldach · nach Lieth',
  steep: 'Bauform B · steiles Walmdach und Umgang',
  shell: 'Modul · zwei Geschosse ohne Dach',
  roof: 'Modul · flaches Satteldach',
  steepRoof: 'Modul · steiles Walmdach',
  gallery: 'Modul · Umgang mit Geländer',
};
export type BlockPostVariant = keyof typeof BLOCK_POST_VARIANTS;

export function blockPostParts(steep = false): Part[] {
  return [
    rootPart(),
    ...masonry(),
    ...blockPostOpenings(steep),
    blockPostDrainage(steep),
    ...(steep ? blockPostGallery() : []),
    ...blockPostRoof(steep),
  ];
}

function rootPart(): Part {
  return {
    id: 'block-post',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      entrance: point(-0.82, 2.03, 0.3),
      wireOutlet: point(0, -1.94, 0.18),
      selection: point(0, 0, 3.9),
      upperFloor: point(0, 0, 3),
      gallery: point(-1.92, 0, 3.04),
    },
  };
}

function masonry(): Part[] {
  return [
    bodyPart('foundation', [
      box(-1.98, -1.88, 0, 3.96, 3.76, 0.3, 0x9b9683, 'platformStone'),
    ]),
    bodyPart(
      'lower-floor',
      buildingWallRing(3.8, 3.6, 0.3, 2.7, 0xa26b50, 'hutBrick'),
    ),
    bodyPart(
      'upper-floor',
      buildingWallRing(3.8, 3.6, 3, 3, 0xa26b50, 'hutBrick'),
    ),
    bodyPart(
      'floor-belt',
      buildingWallRing(3.94, 3.74, 2.95, 0.16, 0xb5ab94, 'platformStone'),
    ),
    bodyPart(
      'cornice',
      buildingWallRing(3.92, 3.72, 5.85, 0.13, 0x8c634b, 'hutBrick'),
    ),
  ];
}

function bodyPart(id: string, shapes: Part['shapes']): Part {
  return {
    id: `block-post:${id}`,
    parent: 'block-post',
    origin: point(),
    shapes,
  };
}

export function placedBlockPostParts(angle = 0, steep = false) {
  return placeAssembly(
    { id: 'block-post', parts: blockPostParts(steep) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
