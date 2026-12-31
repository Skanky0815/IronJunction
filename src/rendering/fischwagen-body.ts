import { fishPanels } from './fischwagen-panels';
import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const IVORY = G.wallColor;
const IRON = 0xaaa99e;
const THICK = 0.075;
const E = G.halfWidth;
const roofZ = (y: number) => G.eaves + G.rise * (1 - (y / 1.47) ** 2);
const roofY = Array.from({ length: 13 }, (_, i) => -1.47 + i * 0.245);

export function fischwagenSides(side: number) {
  const edges = [
    G.bodyRear,
    ...G.hatchX.flatMap((x) => [x - G.hatchWidth / 2, x + G.hatchWidth / 2]),
    G.bodyFront,
  ];
  const y = side * (E - THICK / 2) - THICK / 2;
  return [
    ...edges
      .slice(0, -1)
      .flatMap((x, i) => sidePanel(x, edges[i + 1], y, i % 2 !== 0)),
    ...[G.bodyRear, G.bodyFront - 0.05].map((x) =>
      box(x, side * E - 0.025, G.floor, 0.055, 0.05, G.eaves - G.floor, IRON),
    ),
    ...[G.floor, G.eaves - 0.075].map((z) =>
      box(
        G.bodyRear,
        side * E - 0.04,
        z,
        G.bodyFront - G.bodyRear,
        0.08,
        0.075,
        IVORY,
      ),
    ),
    ...fishPanels(side),
    ...G.hatchX.flatMap((x) => hatchFrame(x, side)),
  ];
}

function sidePanel(x: number, end: number, y: number, opening: boolean) {
  const z = G.hatchFloor + G.hatchHeight;
  const wall = (bottom: number, top: number) =>
    box(x, y, bottom, end - x, THICK, top - bottom, IVORY, 'wagonWhite');
  return opening ? [wall(z, G.eaves)] : [wall(G.floor, G.eaves)];
}

function hatchFrame(x: number, side: number) {
  const y = side * (E + 0.018) - 0.028;
  const a = x - G.hatchWidth / 2,
    b = G.hatchFloor,
    w = G.hatchWidth,
    h = G.hatchHeight;
  return [
    ...[G.floor + 0.075, b + h].map((z) =>
      box(a - 0.045, y, z, w + 0.09, 0.056, 0.045, IRON),
    ),
    ...[a - 0.045, a + w].map((px) =>
      box(px, y, G.floor, 0.045, 0.056, b + h - G.floor, IRON),
    ),
  ];
}

export function hatchPose(x: number, side: number, opening: number) {
  const angle = (Math.min(1, Math.max(0, opening)) * Math.PI) / 2;
  const hinge = point(x, side * (E - 0.012), G.hatchFloor + G.hatchHeight);
  const at = (u: number, t: number, d = 0) =>
    point(
      hinge.x + u,
      hinge.y +
        side * (d * Math.cos(angle) - t * G.hatchHeight * Math.sin(angle)),
      hinge.z - t * G.hatchHeight * Math.cos(angle) - d * Math.sin(angle),
    );
  return { hinge, edge: at(0, 1), at };
}

export function fischwagenHatch(x: number, side: number, opening: number) {
  const { at, hinge, edge } = hatchPose(x, side, opening);
  const half = G.hatchWidth / 2;
  const strip = (a: number, b: number, d = 0) => [
    at(-half, a, d),
    at(half, a, d),
    at(half, b, d),
    at(-half, b, d),
  ];
  const points = strip(0, 1);
  const shapes = [
    surface(points, 0x363c3b),
    ...Array.from({ length: 10 }, (_, i) => {
      const t = (i + 0.5) / 10;
      const slat = strip(t, t + 0.021, 0.009);
      return surface(side > 0 ? slat : slat.reverse(), IRON);
    }),
    surface([...points].reverse(), 0x363c3b),
    tube(points[2], points[3], 0.021, IRON),
  ];
  return { shapes, anchors: { hinge, edge } };
}

export function fischwagenRoof() {
  const a = G.bodyRear - 0.085,
    b = G.bodyFront + 0.085;
  return [
    ...roofY.slice(0, -1).map((y, i) => {
      const t = roofY[i + 1];
      return surface(
        [
          point(a, y, roofZ(y)),
          point(b, y, roofZ(y)),
          point(b, t, roofZ(t)),
          point(a, t, roofZ(t)),
        ],
        G.roofColor,
        'wagonRoof',
      );
    }),
    ...[-2.55, -0.65, 1.25, 3.15].flatMap(vent),
  ];
}

function vent(x: number) {
  const at = (z: number) => point(x, 0, roofZ(0) + z);
  return [
    tube(at(0), at(0.13), 0.075, 0x42433f),
    tube(at(0.13), at(0.16), 0.092, 0x30332e),
  ];
}

export function fischwagenEnd(x: number, side: number) {
  const contour = [
    point(x, -E, G.eaves),
    point(x, E, G.eaves),
    ...roofY
      .filter((y) => Math.abs(y) < E)
      .reverse()
      .map((y) => point(x, y, roofZ(y))),
  ];
  return [
    box(
      x - 0.045,
      -E,
      G.floor,
      0.09,
      2 * E,
      G.eaves - G.floor,
      IVORY,
      'wagonWhite',
    ),
    surface(side < 0 ? contour : [...contour].reverse(), IVORY, 'wagonWhite'),
    ...[-1.11, 1.11].map((y) =>
      box(x + side * 0.05 - 0.025, y, G.floor, 0.05, 0.06, 2.19, IRON),
    ),
  ];
}

export function fishDoor(x: number, side: number, opening: number) {
  const half = G.hatchWidth / 2;
  const angle = opening * Math.PI * 0.56;
  return {
    shapes: [-1, 1].flatMap((leaf) => {
      const at = (u: number, z: number, d = 0) =>
        point(
          x + leaf * (half - u * Math.cos(angle) + d * Math.sin(angle)),
          side * (E + u * Math.sin(angle) + d * Math.cos(angle)),
          z,
        );
      return doorLeaf(at, half - 0.005);
    }),
  };
}

function doorLeaf(
  at: (u: number, z: number, d?: number) => ReturnType<typeof point>,
  w: number,
) {
  const a = G.floor + 0.12,
    b = G.hatchFloor;
  const grip = (z: number) => at(w - 0.07, b - z, 0.028);
  const face = (depth: number) => [
    at(0, a, depth),
    at(w, a, depth),
    at(w, b, depth),
    at(0, b, depth),
  ];
  const front = face(0),
    back = face(-0.04);
  return [
    surface(front, IVORY, 'wagonWhite'),
    surface(back, 0x726655, 'wagonWood'),
    ...front.map((p, i) => {
      const j = (i + 1) % 4;
      return surface([p, front[j], back[j], back[i]], IRON);
    }),
    tube(grip(0.29), grip(0.12), 0.02, 0x323331),
    ...[a + 0.12, b - 0.1].map((z) =>
      tube(at(0, z, 0.014), at(0.16, z, 0.014), 0.018, 0x4b4d48),
    ),
  ];
}
