import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';

export function s9Brakes() {
  return [
    ...[-1, 1].map((s) => s9Part(`brakes:${s}`, brakeSide(s))),
    s9Part('brake-cylinder', cylinder()),
  ];
}

function brakeSide(s: number) {
  const y = s * 0.78;
  const rear = S9.axles[0] + S9.radius + 0.1;
  const front = S9.axles[1] - S9.radius - 0.1;
  return [
    ...shoe(S9.axles[0], 1, y),
    ...shoe(S9.axles[1], -1, y),
    ...[rear, front].flatMap((x) => [
      tube(point(x, s * 0.6, 1.62), point(x, y, 1.62), 0.035, S9.red),
      tube(point(x, y, 1.62), point(x, y, 0.5), 0.035, S9.red),
      tube(point(x, y - 0.07, 0.99), point(x, y + 0.07, 0.99), 0.06, S9.red),
    ]),
    tube(point(rear, y, 0.5), point(front, y, 0.5), 0.03, S9.red),
    tube(point(rear, y, 0.5), point(rear, s * 0.3, 0.5), 0.03, S9.red),
  ];
}

function shoe(axle: number, direction: number, y: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -0.5 + i * 0.1,
      b = a + 0.1;
    const at = (angle: number, r: number, depth: number) =>
      point(
        axle + direction * r * Math.cos(angle),
        depth,
        S9.radius + r * Math.sin(angle),
      );
    const r = S9.radius + 0.02;
    const face = [
      at(a, r, y - 0.07),
      at(b, r, y - 0.07),
      at(b, r + 0.09, y - 0.07),
      at(a, r + 0.09, y - 0.07),
    ];
    return extrude(face, 0.14, S9.red);
  }).flat();
}

function extrude(face: Vec3[], thickness: number, color: number) {
  const back = face.map((p) => ({ ...p, y: p.y + thickness }));
  return [
    surface(face, color),
    surface([...back].reverse(), color),
    ...face.map((p, j) => {
      const k = (j + 1) % face.length;
      return surface([p, face[k], back[k], back[j]], color);
    }),
  ];
}

function cylinder() {
  const x = (S9.axles[0] + S9.axles[1]) / 2;
  return [
    tube(point(x - 0.25, -0.3, 0.5), point(x - 0.25, 0.3, 0.5), 0.2, S9.black),
    box(x - 0.3, -0.45, 0.68, 0.1, 0.9, 0.06, S9.red),
  ];
}
