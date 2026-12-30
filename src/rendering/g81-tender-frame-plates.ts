import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { G81 } from './g81-spec';
export function g81TenderFramePlates(y: number, axles = G81.tenderAxles) {
  const [rear, middle, front] = axles;
  const a = middle + 0.25,
    b = front - 0.25,
    center = (a + b) / 2;
  return [
    ...endPlates(rear, front, y),
    box(rear + 0.25, y - 0.065, 0.38, middle - rear - 0.5, 0.13, 0.66, G81.red),
    ...piercedPlate(a, center, y),
    ...piercedPlate(center, b, y),
  ];
}
export function piercedPlate(
  a: number,
  b: number,
  y: number,
  halfWidth = 0.18,
) {
  const center = (a + b) / 2;
  const outer = outline(a, b, 0.38, 1.04, 0.015);
  const inner = outline(
    center - halfWidth,
    center + halfWidth,
    0.52,
    0.8,
    0.045,
  );
  return outer.flatMap((_, i) => plateSegment(outer, inner, i, y));
}

function outline(a: number, b: number, low: number, high: number, c: number) {
  return [
    point(a + c, 0, low),
    point(b - c, 0, low),
    point(b, 0, low + c),
    point(b, 0, high - c),
    point(b - c, 0, high),
    point(a + c, 0, high),
    point(a, 0, high - c),
    point(a, 0, low + c),
  ];
}
function plateSegment(outer: Vec3[], inner: Vec3[], i: number, y: number) {
  const j = (i + 1) % outer.length;
  const at = (p: Vec3, offset: number) => ({ ...p, y: y + offset });
  const face = [outer[i], outer[j], inner[j], inner[i]];
  return [
    surface(
      face.map((p) => at(p, -0.065)),
      G81.red,
    ),
    surface(face.map((p) => at(p, 0.065)).reverse(), G81.red),
    surface(
      [
        at(inner[i], -0.065),
        at(inner[j], -0.065),
        at(inner[j], 0.065),
        at(inner[i], 0.065),
      ],
      G81.darkRed,
    ),
    surface(
      [
        at(outer[j], -0.065),
        at(outer[i], -0.065),
        at(outer[i], 0.065),
        at(outer[j], 0.065),
      ],
      G81.red,
    ),
  ];
}

function endPlates(rear: number, front: number, y: number) {
  return [
    box(
      rear - G81.tenderRadius,
      y - 0.065,
      0.38,
      G81.tenderRadius - 0.25,
      0.13,
      0.66,
      G81.red,
    ),
    box(
      front + 0.25,
      y - 0.065,
      0.38,
      G81.tenderRadius - 0.25,
      0.13,
      0.66,
      G81.red,
    ),
  ];
}
