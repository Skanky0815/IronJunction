import { point } from './modular/assembly';
import { box, frontFace, surface } from './platform-primitives';
import { brick } from './depot-masonry';

const green = 0x28543e;
const shadow = 0x34271f;
const wood = 'platformGreenWood';
const sides = [-1, 1];

function arch(w: number, h: number, y: number) {
  return [
    point(-w / 2, y, 0),
    point(w / 2, y, 0),
    ...Array.from({ length: 11 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      return point((w * Math.cos(a)) / 2, y, h + 0.15 * Math.sin(a));
    }),
  ];
}

export function header(w: number, h: number) {
  return Array.from({ length: 11 }, (_, i) => {
    const a = (i * Math.PI) / 11 + 0.012,
      b = ((i + 1) * Math.PI) / 11 - 0.012;
    const p = (angle: number, r: number) =>
      point(
        Math.cos(angle) * (w / 2 + 0.03 + r),
        0.065,
        h + Math.sin(angle) * (0.18 + r),
      );
    return surface(
      [p(a, 0), p(a, 0.17), p(b, 0.17), p(b, 0)],
      i % 2 ? brick : 0x853c2d,
    );
  });
}

function panel(x: number, w: number, z: number, h: number) {
  return [
    frontFace(x, 0, z, w, 0.115, h, 0x16352d),
    frontFace(x + 0.035, 0, z + 0.04, w - 0.07, 0.12, h - 0.08, 0x396248, wood),
  ];
}

function glazedLeaf(x: number, w: number, h: number) {
  const z = h * 0.39;
  return [
    ...panel(x, w, 0.13, z - 0.2),
    frontFace(x, 0, z, w, 0.114, h - z - 0.14, 0x72827a, 'windowGlass'),
    ...[1, 2, 3].map((i) =>
      box(x, 0.115, z + (i * (h - z - 0.14)) / 4, w, 0.035, 0.053, green, wood),
    ),
  ];
}

export type DoorStyle = 'glazed' | 'store' | 'plain' | 'office';

function utilityLeaf(w: number, h: number) {
  return [
    ...panel(-w / 2 + 0.085, w - 0.17, 0.12, h - 0.84),
    frontFace(-0.115, 0, h - 0.51, 0.23, 0.115, 0.45, 0x1b382a),
    frontFace(-0.078, 0, h - 0.47, 0.156, 0.12, 0.37, 0x8e9b91, 'windowGlass'),
  ];
}

function leaves(w: number, height: number, style: DoorStyle) {
  const double = style === 'office' || style === 'store';
  const h = style === 'office' ? height - 0.32 : height;
  const width = double ? w / 2 : w;
  const leaf = (x: number) => {
    if (style === 'office') return glazedLeaf(x + 0.085, width - 0.17, h);
    if (style === 'glazed') return utilityLeaf(width, h);
    return panel(x + 0.085, width - 0.17, 0.12, h - 0.23);
  };
  return [
    ...leaf(-w / 2),
    ...(double
      ? [...leaf(0), box(-0.027, 0.1, 0, 0.054, 0.05, h, green, wood)]
      : []),
    box((double ? 0 : w / 2) - 0.16, 0.14, 1.02, 0.12, 0.043, 0.038, 0xd1ae65),
  ];
}

export function greenDoor(w: number, h: number, style: DoorStyle) {
  return [
    surface(arch(w + 0.13, h + 0.04, 0.024), shadow),
    surface(arch(w, h, 0.06), green, wood),
    box(-w / 2, 0.06, 0, w, 0.05, h, green, wood),
    ...sides.map((s) =>
      box((s * w) / 2 - 0.035, 0.03, 0, 0.07, 0.11, h, 0x1d3c32, wood),
    ),
    ...leaves(w, h, style),
    ...header(w, h),
  ];
}

export function transom() {
  return [
    surface(arch(1.25, 0.32, 0.115), 0xb9b199, 'litGlass'),
    box(-0.7, 0.11, -0.05, 1.4, 0.075, 0.085, green, wood),
    box(-0.032, 0.12, 0, 0.064, 0.048, 0.49, green, wood),
  ];
}
