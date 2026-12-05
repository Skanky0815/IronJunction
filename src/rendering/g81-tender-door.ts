import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81TenderDoors() {
  return [-1, 1].map((side) =>
    g81Part(`tender-door:${side}`, door(side), 'tender'),
  );
}
function door(side: number) {
  const y = side * 1.245,
    x = G81.tenderDoorEdge + 0.01;
  return [
    box(x, y - 0.025, 1.29, 0.46, 0.05, 1.16, G81.green),
    ...[1.32, 2.4].map((z) =>
      tube(
        point(-3.1, y + side * 0.032, z),
        point(-2.7, y + side * 0.032, z),
        0.015,
        G81.greenLight,
      ),
    ),
    ...[1.49, 2.22].map((z) =>
      box(-3.15, y - 0.04, z, 0.09, 0.08, 0.055, G81.black),
    ),
    tube(
      point(-2.75, y + side * 0.06, 2.12),
      point(-2.75, y + side * 0.06, 2.27),
      0.018,
      G81.black,
    ),
  ];
}
