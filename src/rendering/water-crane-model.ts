import {
  PLATFORM_CRANE_REACH,
  WATER_CRANE_REACH,
} from '../simulation/water-cranes';
import { point } from './modular/assembly';
import type { Assembly, Part, Box, Tube } from './modular/assembly';
const IRON = 0x455b53,
  EDGE = 0x73847a,
  BRASS = 0xa38d56;
export const CRANE_OVERHEAD_PARTS = ['jib', 'hose', 'lantern'];
export const LAMP_WHITE = 0xffedc1;
export const LAMP_RED = 0xe53e2e;
export const CRANE_REACH = WATER_CRANE_REACH;
export const CRANE_HEIGHT = 3.65;
const tube = (
  a: number[],
  b: number[],
  radius: number,
  color = IRON,
): Tube => ({
  kind: 'tube',
  from: point(a[0], a[1], a[2]),
  to: point(b[0], b[1], b[2]),
  radius,
  color,
});
const box = (a: number[], s: number[], color: number): Box => ({
  kind: 'box',
  from: point(a[0], a[1], a[2]),
  size: point(s[0], s[1], s[2]),
  color,
});
function bolts(z: number, radius: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4,
      x = Math.cos(a) * radius,
      y = Math.sin(a) * radius;
    return tube([x, y, z], [x, y, z + 0.045], 0.035, EDGE);
  });
}
function handwheel() {
  return Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6,
      b = ((i + 1) * Math.PI) / 6;
    return tube(
      [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22],
      [Math.cos(b) * 0.22, 0, Math.sin(b) * 0.22],
      0.022,
      BRASS,
    );
  });
}
function craneFoundation(): Part {
  return {
    id: 'foundation',
    origin: point(),
    shapes: [
      box([-0.65, -0.5, 0], [1.3, 1, 0.12], 0x8d8c78),
      box([-0.42, -0.34, 0.12], [0.84, 0.68, 0.08], IRON),
      ...bolts(0.2, 0.3),
    ],
    anchors: { ground: point() },
  };
}
function craneColumn(): Part {
  return {
    id: 'column',
    parent: 'foundation',
    origin: point(0, 0, 0.2),
    shapes: [
      tube([0, 0, 0], [0, 0, 0.3], 0.25),
      tube([0, 0, 0.3], [0, 0, 3.35], 0.16),
      tube([0, 0, 0.55], [0, 0, 0.65], 0.21, EDGE),
      tube([0, 0, 3.12], [0, 0, 3.3], 0.23, EDGE),
      ...bolts(0.65, 0.17),
      tube([-0.43, 0, 0], [-0.43, 0, 1.12], 0.045, BRASS),
      tube([-0.43, 0, 1.12], [-0.43, -0.2, 1.12], 0.04, BRASS),
    ],
    anchors: { pivot: point(0, 0, CRANE_HEIGHT - 0.2) },
  };
}
function craneValve(): Part {
  return {
    id: 'valve',
    parent: 'column',
    origin: point(-0.43, -0.23, 1.12),
    shapes: [
      ...handwheel(),
      tube([-0.2, 0, 0], [0.2, 0, 0], 0.018, BRASS),
      tube([0, 0, -0.2], [0, 0, 0.2], 0.018, BRASS),
    ],
  };
}
function craneJib(reach: number): Part {
  return {
    id: 'jib',
    parent: 'column',
    origin: point(0, 0, CRANE_HEIGHT - 0.2),
    drive: 'swing',
    shapes: [
      tube([0, 0, -0.15], [0, 0, 0.25], 0.24),
      tube([0, 0, 0], [reach - 0.18, 0, 0], 0.14),
      tube([reach - 0.18, 0, 0], [reach, 0, -0.18], 0.14),
      tube([reach, 0, -0.18], [reach, 0, -0.45], 0.15),
      tube([0.1, 0, 0.23], [reach - 0.55, 0, 0.04], 0.025, EDGE),
      tube([0.18, 0, 0], [0.25, 0, 0], 0.19, EDGE),
      tube([reach - 0.57, 0, 0], [reach - 0.49, 0, 0], 0.18, EDGE),
    ],
    anchors: { outlet: point(reach, 0, -0.45) },
  };
}
function craneLantern(reach: number): Part {
  return {
    id: 'lantern',
    parent: 'jib',
    origin: point(reach - 0.25, 0, 0.12),
    shapes: [
      tube([0, 0, 0], [0, 0, 0.27], 0.035, EDGE),
      box([-0.18, -0.16, 0.25], [0.36, 0.32, 0.4], 0x293d36),
      box([-0.125, -0.17, 0.32], [0.25, 0.035, 0.24], LAMP_WHITE),
      box([-0.125, 0.135, 0.32], [0.25, 0.035, 0.24], LAMP_WHITE),
      box([-0.19, -0.18, 0.65], [0.38, 0.36, 0.055], IRON),
      tube([0, 0, 0.71], [0, 0, 0.79], 0.055, IRON),
    ],
    anchors: { light: point(0, 0, 0.45) },
  };
}
function craneHose(reach: number): Part {
  return {
    id: 'hose',
    parent: 'jib',
    origin: point(reach, 0, -0.45),
    shapes: [
      tube([0, 0, 0], [0, 0, -0.65], 0.115, 0x44483e),
      tube([0, 0, -0.61], [0, 0, -0.7], 0.14, EDGE),
    ],
    anchors: { water: point(0, 0, -0.7) },
  };
}
const waterCrane = (reach: number): Assembly => ({
  id:
    reach === CRANE_REACH ? 'prussian-simple-jib-prototype' : 'platform-crane',
  parts: [
    craneFoundation(),
    craneColumn(),
    craneValve(),
    craneJib(reach),
    craneLantern(reach),
    craneHose(reach),
  ],
});
export const WATER_CRANE = waterCrane(CRANE_REACH);
export const PLATFORM_CRANE = waterCrane(PLATFORM_CRANE_REACH);
