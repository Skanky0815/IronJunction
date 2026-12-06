import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { P8, p8Part } from './p8-spec';

export function p8Brakes() {
  return [-1, 1].map((s) => p8Part(`brakes:${s}`, brakeSide(s)));
}

function brakeSide(s: number) {
  const y = s * 0.92;
  const rear = P8.axles[0] + P8.radius + 0.12;
  const front = P8.axles[1] - P8.radius - 0.12;
  return [
    ...brakeWeb(y),
    ...brakeShoe(P8.axles[0], 1, y),
    ...brakeShoe(P8.axles[1], -1, y),
    ...[rear, front].flatMap((x) => [
      box(x - 0.055, y - 0.055, 1.5, 0.11, 0.11, 0.19, P8.red),
      tube(point(x, y, 1.57), point(x, y, 0.48), 0.038, P8.red),
      tube(point(x, y - 0.07, 0.86), point(x, y + 0.07, 0.86), 0.07, P8.red),
    ]),
    tube(point(rear, y, 0.48), point(front, y, 0.48), 0.035, P8.red),
    tube(
      point((rear + front) / 2, y, 0.48),
      point(front, s * 0.62, 1.37),
      0.027,
      P8.red,
    ),
  ];
}

function brakeShoe(axle: number, direction: number, y: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = -0.6 + i * 0.1,
      b = a + 0.1;
    const at = (angle: number, r: number, depth: number) =>
      point(
        axle + direction * r * Math.cos(angle),
        depth,
        P8.radius + r * Math.sin(angle),
      );
    const face = [
      at(a, P8.radius + 0.025, y - 0.09),
      at(b, P8.radius + 0.025, y - 0.09),
      at(b, P8.radius + 0.13, y - 0.09),
      at(a, P8.radius + 0.13, y - 0.09),
    ];
    return extrude(face, 0.18);
  }).flat();
}

function brakeWeb(y: number) {
  const radius = P8.radius + 0.13;
  const edge = (axle: number, direction: number, angle: number) =>
    point(
      axle + direction * radius * Math.cos(angle),
      y - 0.06,
      P8.radius + radius * Math.sin(angle),
    );
  return Array.from({ length: 12 }, (_, i) => {
    const a = -0.6 + i * 0.1,
      b = a + 0.1;
    return extrude(
      [
        edge(P8.axles[0], 1, a),
        edge(P8.axles[1], -1, a),
        edge(P8.axles[1], -1, b),
        edge(P8.axles[0], 1, b),
      ],
      0.12,
    );
  }).flat();
}

function extrude(face: Vec3[], thickness: number) {
  const back = face.map((p) => ({ ...p, y: p.y + thickness }));
  return [
    surface(face, P8.red),
    surface([...back].reverse(), P8.red),
    ...face.map((p, j) =>
      surface(
        [p, face[(j + 1) % face.length], back[(j + 1) % face.length], back[j]],
        P8.red,
      ),
    ),
  ];
}
