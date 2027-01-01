import type { Topf } from '../shared/topf';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { brakeCabGlass } from './brake-cab-interior';
import { omkCabLowerEnd } from './omk-brake-cover';
import { OMK_CAB_DECK } from './omk-grounded-cab';

const sides = [-1, 1],
  wood = 0x925c45,
  trim = 0x683f31,
  felt = 0x444843;
const bottom = OMK_CAB_DECK + 0.45;
export const TOPF_PLATFORM_LENGTH = 0.93 - 0.042;
const first = 4.14 - TOPF_PLATFORM_LENGTH,
  last = 4.115;
const wallTop = (t: Topf) => (t.sheet === '408' ? 3.81 : 3.662) - 0.12;

function sideWall(s: number, top: number) {
  const y = s * 0.58 - 0.03,
    width = last - first;
  const sill = 2.85 - bottom;
  return [
    box(first, y, bottom, width, 0.06, sill, wood, 'wagonCabWood'),
    box(first, y, 3.45, last - first, 0.06, top - 3.45, wood, 'wagonCabWood'),
    box(first, y, 2.85, 3.46 - first, 0.06, 0.6, wood, 'wagonCabWood'),
    box(3.91, y, 2.85, last - 3.91, 0.06, 0.6, wood, 'wagonCabWood'),
    ...brakeCabGlass(point(3.46, s * 0.58, 2.85), 0.45, 0.6, 'y'),
    ...[2.85, 3.13, 3.425].map((z) =>
      box(3.44, s * 0.615 - 0.0125, z, 0.49, 0.025, 0.025, trim),
    ),
    ...[first, last - 0.042].map((x) =>
      box(x, s * 0.612 - 0.016, bottom, 0.042, 0.032, top - bottom, trim),
    ),
    tube(
      point(3.97, s * 0.64, 2.5),
      point(3.97, s * 0.64, 2.67),
      0.014,
      0x454b3b,
    ),
  ];
}
function endWall(x: number, top: number) {
  return [
    ...omkCabLowerEnd(x),
    box(x, -0.58, bottom, 0.055, 1.16, 1.77 - bottom, trim),
    ...[-0.58, 0.23].map((y) =>
      box(x, y, 2.87, 0.055, 0.35, 0.58, wood, 'wagonCabWood'),
    ),
    ...brakeCabGlass(point(x + 0.025, -0.23, 2.87), 0.46, 0.58, 'x'),
    box(x, -0.25, 3.13, 0.075, 0.5, 0.035, trim),
    box(x, -0.58, 3.45, 0.055, 1.16, top - 3.45, wood, 'wagonCabWood'),
  ];
}
export function topfCab(t: Topf) {
  const top = wallTop(t);
  return [
    ...sides.flatMap((s) => sideWall(s, top)),
    ...[first, last - 0.055].flatMap((x) => endWall(x, top)),
  ];
}
const left = first - 0.048,
  right = last + 0.048;
const segments = 12;
function arch(x: number, i: number, top: number) {
  const u = (2 * i) / segments - 1;
  return point(x, 0.61 * u, top + 0.085 * (1 - u * u));
}
function strip(i: number, top: number) {
  const skin = (z: number) => [
    arch(left, i, z),
    arch(right, i, z),
    arch(right, i + 1, z),
    arch(left, i + 1, z),
  ];
  const upper = skin(top + 0.035),
    lower = skin(top);
  return [
    surface(upper, felt, 'wagonRoof'),
    surface([lower[1], lower[2], upper[2], upper[1]], felt),
    surface([lower[3], lower[0], upper[0], upper[3]], felt),
    surface([...lower].reverse(), trim),
  ];
}
export function topfRoof(t: Topf) {
  const top = wallTop(t);
  const gable = (x: number) =>
    Array.from({ length: segments + 1 }, (_, i) => arch(x, i, top));
  return [
    ...Array.from({ length: segments }, (_, i) => strip(i, top)).flat(),
    ...[-0.68, 0.61].map((y) =>
      box(left, y, top, right - left, 0.07, 0.035, felt, 'wagonRoof'),
    ),
    surface(gable(first), wood, 'wagonCabWood'),
    surface(gable(last).reverse(), wood, 'wagonCabWood'),
  ];
}
