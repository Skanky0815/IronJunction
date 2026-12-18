import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { behindAnnex } from './engine-shed-annex-layout';
import {
  shed,
  SHED_GATE,
  hx,
  hy,
  shedBays,
  shedBrick,
  shedFrontSegments,
  shedGateWood,
  shedIron,
  shedStone,
} from './engine-shed-layout';
import type { BoxDims } from './engine-shed-layout';

export function shedMasonry(): Part[] {
  return [
    shedPart('plinth', shedPlinth()),
    shedPart('walls', [...longWalls(), ...endWalls()]),
    shedPart('pilasters', [...pilasters(), ...eaveCornice()]),
  ];
}

function shedPlinth() {
  const { plinth: h } = shed(),
    t = shed().wall + 0.1,
    x = -hx() - 0.05,
    w = hx() * 2 + 0.1,
    front = hx() - t + 0.05;
  const dims: BoxDims[] = [
    [x, -hy() - 0.05, 0, w, t, h],
    [x, hy() - t + 0.05, 0, w, t, h],
    [x, -hy(), 0, t, hy() * 2, h],
    ...shedFrontSegments(hy()).map(([a, b]): BoxDims => [
      front,
      a,
      0,
      t,
      b - a,
      h,
    ]),
  ];
  return dims.map(shedStone);
}

function longWalls() {
  const { plinth, eave, wall } = shed(),
    h = eave - plinth;
  return [-1, 1].map((side) =>
    shedBrick([
      -hx(),
      side > 0 ? hy() - wall : -hy(),
      plinth,
      hx() * 2,
      wall,
      h,
    ]),
  );
}

function endWalls() {
  const { plinth: p, eave, wall: t, gateWidth: g, gateHeight: gh } = shed(),
    inner = hy() - t,
    front = hx() - t,
    gates = shed().gates;
  const bricks: BoxDims[] = [
    [-hx(), -inner, p, t, inner * 2, eave - p],
    ...shedFrontSegments(inner).map(([a, b]): BoxDims => [
      front,
      a,
      p,
      t,
      b - a,
      eave - p,
    ]),
    ...gates.map((o): BoxDims => [front, o - g / 2, gh, t, g, eave - gh]),
  ];
  const stones: BoxDims[] = gates.flatMap((o): BoxDims[] => [
    [hx() - 0.02, o - g / 2 - 0.2, gh - 0.05, 0.1, g + 0.4, 0.32],
    [hx() + 0.02, o - 0.25, gh - 0.08, 0.12, 0.5, 0.42],
  ]);
  return [...bricks.map(shedBrick), ...stones.map(shedStone)];
}

function pilasters() {
  const { plinth, eave, bay } = shed(),
    count = shed().length / bay + 1,
    h = eave - plinth - 0.4;
  return [-1, 1].flatMap((side) =>
    Array.from({ length: count }, (_, i) => {
      const x = Math.max(-hx(), Math.min(hx() - 0.5, -hx() + i * bay - 0.25));
      return shedBrick([
        x,
        side > 0 ? hy() : -hy() - 0.12,
        plinth,
        0.5,
        0.12,
        h,
      ]);
    }),
  );
}

function eaveCornice() {
  const { eave } = shed();
  return [-1, 1].flatMap((side) =>
    [0, 1].map((step) => {
      const depth = 0.1 + step * 0.08,
        x = -hx() - 0.04 - step * 0.06;
      const y = side > 0 ? hy() : -hy() - depth;
      return shedBrick([x, y, eave - 0.42 + step * 0.2, -2 * x, depth, 0.2]);
    }),
  );
}

export function shedWindows(): Part[] {
  const side = (s: number) =>
    shedBays().flatMap((x, i) =>
      s < 0 && shed().annex && behindAnnex(x)
        ? []
        : shedOpening(
            `window:${s}:${i}`,
            point(x, s * hy()),
            s > 0 ? 0 : Math.PI,
            shedWindow(1.6, 2.2, 2.6),
          ),
    );
  return [
    ...side(-1),
    ...side(1),
    ...shed().backWindows.map((y, i) =>
      shedOpening(
        `window:back:${i}`,
        point(-hx(), y),
        Math.PI / 2,
        shedWindow(1.2, 2.2, 2.6),
      ),
    ),
  ];
}

export function shedWindow(width: number, height: number, sill: number) {
  const cols = Math.max(2, Math.round(width / 0.4)),
    rows = Math.round(height / 0.45),
    left = -width / 2;
  const bar = (x: number, z: number, w: number, h: number) =>
    shedIron([x, 0.03, z, w, 0.035, h]);
  return [
    box(
      left - 0.08,
      0,
      sill - 0.06,
      width + 0.16,
      0.02,
      height + 0.12,
      0x3f3a33,
    ),
    box(left, 0.02, sill, width, 0.012, height, 0x5d7774, 'shedGlass'),
    ...Array.from({ length: cols + 1 }, (_, i) =>
      bar(left + (i * width) / cols - 0.02, sill, 0.04, height),
    ),
    ...Array.from({ length: rows + 1 }, (_, i) =>
      bar(left, sill + (i * height) / rows - 0.02, width, 0.04),
    ),
    shedStone([left - 0.14, -0.02, sill - 0.13, width + 0.28, 0.24, 0.09]),
    ...windowArch(width, height + sill),
  ];
}

function windowArch(width: number, top: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI * (0.18 + (0.64 * i) / 6),
      x = (-Math.cos(a) * width) / 1.6,
      z = top - 0.06 + Math.sin(a) * 0.14;
    return box(x - 0.12, 0.01, z, 0.24, 0.1, 0.2, 0xa97758, 'hutBrick');
  });
}

export function shedGate(): Part[] {
  const { gateWidth, gateHeight, gates } = shed(),
    leaf = gateWidth / 2;
  return gates.flatMap((o, k) =>
    [-1, 1].map((side) => ({
      ...shedOpening(
        `gate:${k}:${side}`,
        point(hx() + leaf / 2, o + side * (gateWidth / 2 + 0.12)),
        side > 0 ? Math.PI : 0,
        gateLeaf(leaf, gateHeight - 0.08, side),
      ),
      anchors: { hinge: point(-leaf / 2, 0, 0) },
    })),
  );
}

function gateLeaf(width: number, height: number, side: number) {
  const w = width / 2,
    hinge = side > 0 ? w - 0.7 : -w;
  return [
    shedGateWood([-w, 0.02, 0.05, width, 0.08, height]),
    ...gateGrooves(width, height),
    ...[0.35, height / 2, height - 0.5].map((z) =>
      shedGateWood([-w + 0.05, 0.1, z, width - 0.1, 0.05, 0.16]),
    ),
    brace(point(-w + 0.12, 0.13, 0.5), point(w - 0.12, 0.13, height / 2)),
    brace(
      point(-w + 0.12, 0.13, height / 2 + 0.2),
      point(w - 0.12, 0.13, height - 0.55),
    ),
    ...[0.42, height - 0.42].map((z) =>
      shedIron([hinge, 0.155, z - 0.03, 0.7, 0.012, 0.06]),
    ),
  ];
}

function gateGrooves(width: number, height: number) {
  return Array.from({ length: Math.floor(width / 0.18) }, (_, i) => {
    const x = -width / 2 + 0.18 * (i + 1) - 0.01;
    return box(x, 0.1, 0.08, 0.02, 0.008, height - 0.06, 0x2c3d33);
  });
}

const brace = (a: Vec3, b: Vec3) =>
  tube(a, b, 0.05, SHED_GATE, 'platformGreenWood');

function shedOpening(
  id: string,
  origin: Vec3,
  yaw: number,
  shapes: Part['shapes'],
): Part {
  return {
    id: `engine-shed:opening:${id}`,
    parent: 'engine-shed',
    origin,
    yaw,
    shapes,
  };
}

export function shedPart(id: string, shapes: Part['shapes']): Part {
  return {
    id: `engine-shed:${id}`,
    parent: 'engine-shed',
    origin: point(),
    shapes,
  };
}
