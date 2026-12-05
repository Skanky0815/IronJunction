import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81LeftEquipment() {
  return [
    g81Part('feed-pump:left', feedPump(), 'engine', point(G81.axles[1])),
    g81Part('long-tank:left', longTank()),
  ];
}
function feedPump() {
  return [
    box(-0.2, -1.19, 1.6, 0.4, 0.34, 0.07, G81.green),
    tube(point(0, -1.02, 1.67), point(0, -1.02, 2.08), 0.16, G81.green),
    tube(point(0, -1.02, 2.19), point(0, -1.02, 2.62), 0.12, G81.green),
    tube(point(0, -1.02, 2.08), point(0, -1.02, 2.19), 0.055, G81.steel),
    tube(point(0, -1.02, 2.62), point(0.38, -0.65, 2.7), 0.032, G81.green),
    tube(point(0, -1.17, 1.84), point(0.3, -1.17, 1.84), 0.035, G81.green),
  ];
}
function longTank() {
  const center = G81.axles[2],
    halfLength = (6.7 - (center - G81.radius)) / 4,
    rear = center - halfLength,
    front = center + halfLength;
  return [
    tube(point(rear, -1.03, 1.89), point(front, -1.03, 1.89), 0.22, G81.green),
    ...[rear + 0.18, front - 0.18].flatMap((x) => [
      tube(
        point(x, -1.03, 1.89),
        point(x + 0.035, -1.03, 1.89),
        0.235,
        G81.greenLight,
      ),
      tube(point(x, -1.03, 1.6), point(x, -1.03, 1.67), 0.045, G81.black),
    ]),
  ];
}
