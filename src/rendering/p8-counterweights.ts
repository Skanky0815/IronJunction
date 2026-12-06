import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
export function p8Counterweight(x: number, side: number) {
  const phase = 0.3 + (side < 0 ? Math.PI / 2 : 0),
    sweep = P8.axles.indexOf(x) === 1 ? 1.35 : 0.72;
  const outer = Array.from({ length: 17 }, (_, i) => {
    const a = phase + Math.PI - sweep + (i * sweep) / 8;
    return point(
      0.765 * Math.cos(a),
      side * 0.875,
      P8.radius + 0.765 * Math.sin(a),
    );
  });
  const inner = outer.map((p) => ({ ...p, y: p.y - side * 0.055 }));
  return p8Part(
    `wheel:${x}:${side}:counterweight`,
    casting(outer, inner),
    'engine',
    point(x),
  );
}
function casting(
  outer: import('./modular/assembly').Vec3[],
  inner: import('./modular/assembly').Vec3[],
) {
  return [
    surface(outer, P8.red),
    surface([...inner].reverse(), P8.red),
    ...outer.map((p, i) =>
      surface(
        [
          p,
          outer[(i + 1) % outer.length],
          inner[(i + 1) % inner.length],
          inner[i],
        ],
        P8.red,
      ),
    ),
  ];
}
