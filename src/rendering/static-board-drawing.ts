import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { point, project, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { paintAssemblyFaces, paintAssemblyParts } from './modular/drawing';
import { gpuActive } from './gpu/gpu-routing';
import { boardDetailParts } from './static-board-details';
import { detailFaces } from './gpu/gpu-details';
import type { MaterialPalette } from './coal-materials';
import {
  boardOutline,
  boardParts,
  BOARD_SPECS,
  boardFrontVisible,
} from './static-board-model';
import type { BoardKind } from './static-board-model';
import { boardLetters } from './static-board-lettering';
function polygon(g: ModelLayer, points: Vec3[], angle: number, color: number) {
  return g.ink
    .poly(
      points.flatMap((p) => {
        const q = project(transform(p, point(), angle));
        return [q.x, q.y];
      }),
    )
    .fill(color);
}
function rect(
  g: ModelLayer,
  angle: number,
  x: number,
  z: number,
  w: number,
  h: number,
  color: number,
  y = 0.038,
) {
  polygon(
    g,
    [
      point(x, y, z),
      point(x + w, y, z),
      point(x + w, y, z + h),
      point(x, y, z + h),
    ],
    angle,
    color,
  );
}
function face(
  g: ModelLayer,
  kind: BoardKind,
  angle: number,
  mirrored: boolean,
) {
  polygon(
    g,
    boardOutline(kind).map((p) => ({ ...p, y: 0.036 })),
    angle,
    0xf0ecdf,
  );
  const outline = boardOutline(kind).flatMap((p) => {
    const q = project(transform({ ...p, y: 0.038 }, point(), angle));
    return [q.x, q.y];
  });
  g.ink.poly(outline).stroke({ color: 0x51534a, width: 0.012 });
  symbols(g, kind, angle, mirrored);
  edgeWear(g, kind, angle);
}
function symbols(
  g: ModelLayer,
  kind: BoardKind,
  angle: number,
  mirrored: boolean,
) {
  const s = BOARD_SPECS[kind],
    low = s.top - s.height;
  if (kind === 'halt')
    rect(
      g,
      angle,
      -s.width / 2 + 0.035,
      low + 0.035,
      s.width - 0.07,
      s.height - 0.07,
      0xa53b2c,
    );
  else if (kind === 'stop')
    for (const glyph of boardLetters(
      'H',
      s.width * 0.53,
      s.height * 0.67,
      low + s.height * 0.16,
      mirrored,
    ))
      polygon(g, glyph, angle, 0x222c26);
  else shuntLetters(g, angle, low, mirrored);
}
function shuntLetters(
  g: ModelLayer,
  angle: number,
  low: number,
  mirrored: boolean,
) {
  for (const [text, w, h, z] of [
    ['HALT', 0.25, 0.12, low + 0.2],
    ['FUR', 0.11, 0.05, low + 0.12],
    ['RANGIERFAHRTEN', 0.3, 0.045, low + 0.055],
  ] as const)
    for (const glyph of boardLetters(text, w, h, z, mirrored))
      polygon(g, glyph, angle, 0x26312a);
  rect(g, angle, -0.008, low + 0.177, 0.006, 0.006, 0x26312a);
  rect(g, angle, 0.008, low + 0.177, 0.006, 0.006, 0x26312a);
}

function back(g: ModelLayer, kind: BoardKind, angle: number) {
  const s = BOARD_SPECS[kind],
    low = s.top - s.height;
  polygon(
    g,
    boardOutline(kind).map((p) => ({ ...p, y: -0.016 })),
    angle,
    0x697268,
  );
  rect(g, angle, -0.04, low, 0.08, s.height - 0.28, 0x84745a, -0.095);
  for (const z of [low + s.height * 0.21, low + s.height * 0.79]) {
    rect(
      g,
      angle,
      -s.width * 0.42,
      z - 0.015,
      s.width * 0.84,
      0.03,
      0x414d45,
      -0.026,
    );
    for (const x of [-s.width * 0.3, s.width * 0.3])
      rect(g, angle, x, z - 0.006, 0.012, 0.012, 0xa7a695, -0.028);
  }
}
function edgeWear(g: ModelLayer, kind: BoardKind, angle: number) {
  const s = BOARD_SPECS[kind],
    low = s.top - s.height;
  for (let i = 0; i < 11; i++) {
    const t = ((i * 43 + 17) % 101) / 101,
      side = i % 2 ? -1 : 1;
    rect(
      g,
      angle,
      side * (s.width / 2 - 0.013),
      low + 0.025 + t * (s.height - 0.08),
      0.007,
      0.003 + (i % 3) * 0.004,
      i % 3 ? 0xb9ae91 : 0x6a6251,
    );
  }
  for (const x of [-s.width * 0.34, s.width * 0.34])
    for (const z of [low + s.height * 0.1, low + s.height * 0.73]) {
      const circle = Array.from({ length: 12 }, (_, i) =>
        point(
          x + Math.cos((i * Math.PI) / 6) * 0.0065,
          0.039,
          z + Math.sin((i * Math.PI) / 6) * 0.0065,
        ),
      );
      polygon(g, circle, angle, 0x8c8b7b);
    }
}
export function createStaticBoard(
  kind: BoardKind,
  angle = 0,
  materials: MaterialPalette = {},
  mirrored = false,
) {
  const root = new Container(),
    structure = new ModelLayer(),
    detail = new ModelLayer();
  paintAssemblyParts(structure, boardParts(kind, angle), true, materials, true);
  if (gpuActive())
    paintAssemblyFaces(detail, boardDetailFaces(kind, angle), materials);
  else if (boardFrontVisible(angle)) face(detail, kind, angle, mirrored);
  else if (Math.cos(angle) < -1e-6) back(detail, kind, angle);
  root.addChild(structure, detail);
  return root;
}

const boardDetailFaces = (kind: BoardKind, angle: number) =>
  detailFaces(boardDetailParts(kind), angle);
