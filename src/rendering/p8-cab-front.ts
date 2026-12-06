import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { P8 } from './p8-spec';

const inner = P8.boilerRadius + 0.025;
const outer = 1.12;
const center = (inner + outer) / 2;
const halfWidth = (outer - inner) / 2;
const corner = halfWidth - 0.1;

export function p8CabFront() {
  return [
    box(-0.25, -1.3, 1.23, 0.07, 2.6, 1.27, P8.green),
    box(-0.25, -1.3, 3.27, 0.07, 2.6, 0.25, P8.green),
    box(-0.25, -inner, 2.5, 0.07, inner * 2, 0.77, P8.green),
    ...[-1, 1].flatMap((s) => [
      box(-0.25, s > 0 ? 1.12 : -1.3, 2.5, 0.07, 0.18, 0.77, P8.green),
      ...window(s * center),
    ]),
  ];
}

function profile(y: number) {
  return [
    point(-0.175, y - halfWidth, 2.5),
    point(-0.175, y + halfWidth, 2.5),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i * Math.PI) / 16;
      return point(
        -0.175,
        y + corner + 0.1 * Math.cos(a),
        3.11 + 0.16 * Math.sin(a),
      );
    }),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 16;
      return point(
        -0.175,
        y - corner + 0.1 * Math.cos(a),
        3.11 + 0.16 * Math.sin(a),
      );
    }),
  ];
}

function window(y: number) {
  const points = profile(y);
  return [
    surface(points, P8.glass),
    ...points.map((p, i) =>
      tube(p, points[(i + 1) % points.length], 0.019, P8.greenLight),
    ),
    ...corners(y),
    ...sunshade(y),
  ];
}

function corners(y: number) {
  return [-1, 1].flatMap((s) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 16,
        b = ((i + 1) * Math.PI) / 16;
      const edge = (angle: number) =>
        point(
          -0.18,
          y + s * (corner + 0.1 * Math.cos(angle)),
          3.11 + 0.16 * Math.sin(angle),
        );
      const p = edge(a),
        q = edge(b);
      return surface(
        [p, q, point(q.x, q.y, 3.27), point(p.x, p.y, 3.27)],
        P8.green,
      );
    }),
  );
}

function sunshade(y: number) {
  const rim = [
    point(-0.17, y + halfWidth + 0.02, 2.85),
    ...profile(y)
      .slice(2)
      .map((p) => point(-0.17, p.y, p.z + 0.025)),
    point(-0.17, y - halfWidth - 0.02, 2.85),
  ];
  const lip = rim.map((p) =>
    point(
      p.x + 0.035 + 0.28 * Math.max(0, (p.z - 2.85) / 0.445),
      p.y,
      p.z - 0.035,
    ),
  );
  return rim
    .slice(1)
    .flatMap((p, i) => [
      surface([rim[i], p, lip[i + 1], lip[i]], P8.green),
      tube(lip[i], lip[i + 1], 0.014, P8.green),
    ]);
}
