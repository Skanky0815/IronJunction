import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { PFW as G, PFW_DARK_WOOD, pfwPart as part } from './pfw-spec';
import {
  PFW_LANTERN as L,
  PFW_ROOF_HALF,
  pfwLanternEaves,
  pfwLanternFoot,
  pfwLanternZ,
  pfwRoofZ,
} from './pfw-roof-profile';

const REAR = G.bodyRear - 0.08,
  FRONT = G.bodyFront + 0.04;
const ROOF = 0x68665c;

export function pfwRoof() {
  return [
    part('roof', [
      ...strips(-PFW_ROOF_HALF, -L.half, 6, pfwRoofZ),
      ...strips(L.half, PFW_ROOF_HALF, 6, pfwRoofZ),
    ]),
    part(
      'lantern-roof',
      strips(-L.half - 0.06, L.half + 0.06, 8, pfwLanternZ, 0x7d7b70),
    ),
    part('roof-joints', joints()),
    part('lantern', [
      ...[-1, 1].flatMap(lanternSide),
      ...[REAR + 0.05, FRONT - 0.05].flatMap(lanternEnd),
    ]),
    part(
      'gutters',
      [-1, 1].map((side) =>
        tube(
          point(REAR, side * 1.48, G.eaves),
          point(FRONT, side * 1.48, G.eaves),
          0.025,
          0x55584c,
        ),
      ),
    ),
    part('vents', [1.02, -1.35].flatMap(vent)),
    part('lamp', lamp(-0.17)),
  ];
}
function strips(
  from: number,
  to: number,
  n: number,
  z: (y: number) => number,
  color = ROOF,
) {
  return Array.from({ length: n }, (_, i) => {
    const y = from + ((to - from) * i) / n,
      next = from + ((to - from) * (i + 1)) / n;
    return surface(
      [
        point(REAR, y, z(y)),
        point(FRONT, y, z(y)),
        point(FRONT, next, z(next)),
        point(REAR, next, z(next)),
      ],
      color,
      'wagonRoof',
    );
  });
}
const PANES = 8;
const PANE = (G.bodyFront - G.bodyRear) / PANES;
function lanternSide(side: number) {
  const y = side * L.half - 0.03,
    foot = pfwLanternFoot() - 0.04,
    top = pfwLanternEaves();
  const wall = FRONT - REAR - 0.1;
  return [
    box(
      REAR + 0.05,
      y,
      foot,
      wall,
      0.06,
      top - foot,
      PFW_DARK_WOOD,
      'wagonWood',
    ),
    ...panes(side * (L.half + 0.04) - 0.01, foot, top),
    ...Array.from({ length: PANES + 1 }, (_, i) =>
      box(
        G.bodyRear + i * PANE - 0.03,
        side * (L.half + 0.045) - 0.0125,
        foot,
        0.06,
        0.025,
        top - foot,
        0x4a3226,
      ),
    ),
  ];
}
function panes(y: number, foot: number, top: number) {
  return Array.from({ length: PANES }, (_, i) =>
    box(
      G.bodyRear + i * PANE + 0.1,
      y,
      foot + 0.1,
      PANE - 0.2,
      0.02,
      top - foot - 0.17,
      i % 3 !== 1 ? 0x5d7178 : 0x2b2a24,
    ),
  );
}
function lanternEnd(x: number) {
  const foot = pfwLanternFoot() - 0.04,
    n = 8;
  const pts = [
    point(x, -L.half, foot),
    point(x, L.half, foot),
    ...Array.from({ length: n + 1 }, (_, i) => {
      const y = L.half - (i * L.half * 2) / n;
      return point(
        x,
        y,
        i === 0 || i === n ? pfwLanternEaves() : pfwLanternZ(y) - 0.01,
      );
    }),
  ];
  return [pts, [...pts].reverse()].map((p) =>
    surface(p, PFW_DARK_WOOD, 'wagonWood'),
  );
}
function vent(x: number) {
  const z = pfwLanternZ(0);
  return [
    tube(point(x, 0, z - 0.02), point(x, 0, z + 0.16), 0.055, 0x4f5449),
    tube(point(x, 0, z + 0.16), point(x, 0, z + 0.24), 0.11, 0x5c6155),
    tube(point(x, 0, z + 0.24), point(x, 0, z + 0.27), 0.07, 0x4f5449),
  ];
}
function lamp(x: number) {
  const z = pfwLanternZ(0);
  return [
    tube(point(x, 0, z - 0.02), point(x, 0, z + 0.1), 0.12, 0x5c6155),
    tube(point(x, 0, z + 0.1), point(x, 0, z + 0.16), 0.085, 0x4f5449),
    tube(point(x, 0, z + 0.16), point(x, 0, z + 0.22), 0.03, 0x4f5449),
  ];
}
function joints() {
  return [-3.4, -2.2, -1, 0.2, 1.4, 2.6, 3.8].flatMap((x) =>
    [-1, 1].flatMap((side) =>
      Array.from({ length: 3 }, (_, i) => {
        const a = side * (L.half + (i * (PFW_ROOF_HALF - L.half)) / 3),
          b = side * (L.half + ((i + 1) * (PFW_ROOF_HALF - L.half)) / 3);
        return tube(
          point(x, a, pfwRoofZ(a) + 0.008),
          point(x, b, pfwRoofZ(b) + 0.008),
          0.008,
          0x72776f,
        );
      }),
    ),
  );
}
