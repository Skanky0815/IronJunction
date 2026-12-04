import { boardOutline, BOARD_SPECS } from './static-board-model';
import type { BoardKind } from './static-board-model';
import { boardLetters } from './static-board-lettering';
import { point } from './modular/assembly';
import type { Part, Surface, Vec3 } from './modular/assembly';

const FRONT = 0.038;
const surface = (points: Vec3[], color: number): Surface => ({
  kind: 'surface',
  points: points.map((p) => ({ ...p, y: p.y > 0 ? FRONT : p.y })),
  color,
});
function rect(
  x: number,
  z: number,
  w: number,
  h: number,
  color: number,
  y = FRONT,
): Surface {
  return surface(
    [
      point(x, y, z),
      point(x + w, y, z),
      point(x + w, y, z + h),
      point(x, y, z + h),
    ],
    color,
  );
}
function outlineRing(kind: BoardKind): Surface[] {
  const outline = boardOutline(kind),
    half = 0.006;
  return outline.map((a, i) => {
    const b = outline[(i + 1) % outline.length],
      length = Math.hypot(b.x - a.x, b.z - a.z) || 1,
      nx = (-(b.z - a.z) / length) * half,
      nz = ((b.x - a.x) / length) * half;
    return surface(
      [
        point(a.x - nx, FRONT, a.z - nz),
        point(b.x - nx, FRONT, b.z - nz),
        point(b.x + nx, FRONT, b.z + nz),
        point(a.x + nx, FRONT, a.z + nz),
      ],
      0x51534a,
    );
  });
}
function symbols(kind: BoardKind): Surface[] {
  const s = BOARD_SPECS[kind],
    low = s.top - s.height;
  if (kind === 'halt')
    return [
      rect(
        -s.width / 2 + 0.035,
        low + 0.035,
        s.width - 0.07,
        s.height - 0.07,
        0xa53b2c,
      ),
    ];
  if (kind === 'stop')
    return boardLetters(
      'H',
      s.width * 0.53,
      s.height * 0.67,
      low + s.height * 0.16,
    ).map((glyph) => surface(glyph, 0x222c26));
  return shuntSymbols(low);
}
function shuntSymbols(low: number): Surface[] {
  return [
    ...(
      [
        ['HALT', 0.25, 0.12, low + 0.2],
        ['FUR', 0.11, 0.05, low + 0.12],
        ['RANGIERFAHRTEN', 0.3, 0.045, low + 0.055],
      ] as const
    ).flatMap(([text, w, h, z]) =>
      boardLetters(text, w, h, z).map((glyph) => surface(glyph, 0x26312a)),
    ),
    rect(-0.008, low + 0.177, 0.006, 0.006, 0x26312a),
    rect(0.008, low + 0.177, 0.006, 0.006, 0x26312a),
  ];
}
function wear(kind: BoardKind): Surface[] {
  const s = BOARD_SPECS[kind],
    low = s.top - s.height;
  const marks = Array.from({ length: 11 }, (_, i) => {
    const t = ((i * 43 + 17) % 101) / 101,
      side = i % 2 ? -1 : 1;
    return rect(
      side * (s.width / 2 - 0.013),
      low + 0.025 + t * (s.height - 0.08),
      0.007,
      0.003 + (i % 3) * 0.004,
      i % 3 ? 0xb9ae91 : 0x6a6251,
    );
  });
  const rivets = [-s.width * 0.34, s.width * 0.34].flatMap((x) =>
    [low + s.height * 0.1, low + s.height * 0.73].map((z) =>
      surface(
        Array.from({ length: 12 }, (_, i) =>
          point(
            x + Math.cos((i * Math.PI) / 6) * 0.0065,
            FRONT,
            z + Math.sin((i * Math.PI) / 6) * 0.0065,
          ),
        ),
        0x8c8b7b,
      ),
    ),
  );
  return [...marks, ...rivets];
}
function back(kind: BoardKind): Surface[] {
  const s = BOARD_SPECS[kind],
    low = s.top - s.height;
  return [
    surface(
      boardOutline(kind).map((p) => ({ ...p, y: -0.016 })),
      0x697268,
    ),
    rect(-0.04, low, 0.08, s.height - 0.28, 0x84745a, -0.095),
    ...[low + s.height * 0.21, low + s.height * 0.79].flatMap((z) => [
      rect(-s.width * 0.42, z - 0.015, s.width * 0.84, 0.03, 0x414d45, -0.026),
      ...[-s.width * 0.3, s.width * 0.3].map((x) =>
        rect(x, z - 0.006, 0.012, 0.012, 0xa7a695, -0.028),
      ),
    ]),
  ];
}
export function boardDetailParts(kind: BoardKind): Part[] {
  return [
    {
      id: 'front-detail',
      origin: point(),
      shapes: [
        surface(boardOutline(kind), 0xf0ecdf),
        ...outlineRing(kind),
        ...symbols(kind),
        ...wear(kind),
      ],
    },
    { id: 'back-detail', origin: point(), shapes: back(kind) },
  ];
}
