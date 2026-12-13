import { ModelLayer } from './model-layer';
import type { Point } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly, point, transform } from './modular/assembly';
import { surface } from './platform-primitives';
import { BED_FILL } from './tracks/track3d/track3d-profile';

export type SandRect = { x: number; y: number; w: number; h: number };

const LIFT = 0.02;

const corners = (r: SandRect): Point[] => [
  { x: r.x, y: r.y },
  { x: r.x + r.w, y: r.y },
  { x: r.x + r.w, y: r.y + r.h },
  { x: r.x, y: r.y + r.h },
];

export function createSandGround(
  outlines: Point[][],
  materials: MaterialPalette,
  label = 'sand-ground',
) {
  const g = new ModelLayer({ label }),
    shapes = outlines.map((outline) =>
      surface(
        outline.map((p) => point(p.x, p.y, LIFT)),
        BED_FILL.sand,
        'trackSand',
      ),
    );
  paintAssemblyParts(
    g,
    placeAssembly(
      { id: label, parts: [{ id: label, origin: point(), shapes }] },
      {},
    ),
    true,
    materials,
    true,
    false,
  );
  return g;
}

export function sandRects(
  rects: SandRect[],
  angle: number,
  materials: MaterialPalette,
) {
  return createSandGround(
    rects.map((r) =>
      corners(r).map((p) => transform(point(p.x, p.y), point(), angle)),
    ),
    materials,
  );
}
