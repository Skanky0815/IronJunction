import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81RightEquipment() {
  return [
    g81Part('small-right-tank', smallTank(), 'engine', point(G81.axles[0])),
    g81Part('air-pump', pump(), 'engine', point(G81.axles[1])),
    g81Part('air-reservoir', longTank()),
  ];
}
function smallTank() {
  return [
    tube(point(-0.4, 1.02, 1.86), point(0.4, 1.02, 1.86), 0.19, G81.green),
    ...[-0.28, 0.28].flatMap((x) => [
      tube(
        point(x, 1.02, 1.86),
        point(x + 0.03, 1.02, 1.86),
        0.205,
        G81.greenLight,
      ),
      tube(point(x, 1.02, 1.6), point(x, 1.02, 1.67), 0.04, G81.black),
    ]),
  ];
}
function pump() {
  return [
    tube(point(0, 1.02, 1.6), point(0, 1.02, 2.18), 0.14, G81.black),
    tube(point(0, 1.02, 2.31), point(0, 1.02, 2.85), 0.11, G81.black),
    tube(point(0, 1.02, 2.18), point(0, 1.02, 2.31), 0.04, G81.black),
    tube(point(0, 1.02, 2.85), point(0.45, 0.65, 2.95), 0.025, G81.black),
  ];
}
function longTank() {
  const rear = G81.axles[2] + G81.radius + 0.05,
    front = 6.7;
  return [
    tube(point(rear, 1.03, 1.89), point(front, 1.03, 1.89), 0.22, G81.green),
    ...[rear + 0.18, front - 0.18].flatMap((x) => [
      tube(
        point(x, 1.03, 1.89),
        point(x + 0.035, 1.03, 1.89),
        0.235,
        G81.greenLight,
      ),
      tube(point(x, 1.03, 1.6), point(x, 1.03, 1.67), 0.045, G81.black),
    ]),
  ];
}
