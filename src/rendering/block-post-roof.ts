import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface } from './platform-primitives';
import { blockRoofProfile } from './block-post-roof-layout';
import type { BlockRoof } from './block-post-roof-layout';
import {
  tiledRoofSheets,
  tiledRoofCaps,
  tiledRoofChimney,
  roofDrainage,
} from './building-tiled-roof';

export function blockPostRoof(steep: boolean): Part[] {
  const r = blockRoofProfile(steep);
  return [
    {
      id: 'block-post:roof-base',
      parent: 'block-post',
      origin: point(),
      yaw: r.yaw,
      shapes: [],
    },
    roofPart('gable', r.hip ? [] : gables(r)),
    {
      ...roofPart('roof', tiledRoofSheets(r)),
      anchors: {
        ridge: point(0, 0, r.eave + r.rise),
        eave: point(0, r.halfDepth, r.eave),
      },
    },
    roofPart('ridge', tiledRoofCaps(r)),
    {
      ...roofPart('chimney', tiledRoofChimney(r)),
      origin: point(-0.45, -0.55),
      anchors: { outlet: point(0, 0, r.eave + r.rise + 0.65) },
    },
  ];
}

const roofPart = (id: string, shapes: Part['shapes']): Part => ({
  id: `block-post:${id}`,
  parent: 'block-post:roof-base',
  origin: point(),
  shapes,
});

function gables(r: BlockRoof) {
  return [-1, 1].map((side) =>
    surface(
      [
        point(side * 1.8, -1.9, r.eave),
        point(side * 1.8, 1.9, r.eave),
        point(side * 1.8, 0, r.eave + r.rise),
      ],
      0xa26b50,
      'hutBrick',
    ),
  );
}

export function blockPostDrainage(steep: boolean): Part {
  const r = blockRoofProfile(steep);
  return {
    id: 'block-post:drainage',
    parent: 'block-post',
    origin: point(),
    yaw: r.yaw,
    shapes: roofDrainage(r),
  };
}
