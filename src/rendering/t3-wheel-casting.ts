import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { T3 } from './t3-spec';

type Outline = [number, number][];
export function wheelCasting(
  outline: Outline,
  y: number,
  width: number,
  color: number,
) {
  const at = (dy: number) =>
    outline.map(([x, z]) => point(x, y + dy, 0.55 + z));
  const back = at(-width / 2),
    front = at(width / 2);
  return [
    surface(back, color),
    surface([...front].reverse(), color),
    ...back.map((p, i) =>
      surface(
        [
          p,
          front[i],
          front[(i + 1) % front.length],
          back[(i + 1) % back.length],
        ],
        color,
      ),
    ),
  ];
}
export function t3CastSpokes(y: number, phase: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = phase + (i * Math.PI) / 6;
    const p = (r: number, w: number): [number, number] => [
      r * Math.cos(a) - w * Math.sin(a),
      r * Math.sin(a) + w * Math.cos(a),
    ];
    return wheelCasting(
      [p(0.095, -0.035), p(0.454, -0.025), p(0.454, 0.025), p(0.095, 0.035)],
      y,
      0.052,
      T3.red,
    );
  }).flat();
}
export function t3Counterweight(side: number, phase: number) {
  const outline: Outline = Array.from({ length: 19 }, (_, i) => {
    const a = phase + Math.PI - 1.08 + i * 0.12;
    return [0.444 * Math.cos(a), 0.444 * Math.sin(a)];
  });
  return wheelCasting(outline, side * 0.87, 0.055, 0xa54e3b);
}
