import type { Settlement } from './scenery';

export function plantedEdges(
  groves: number[][],
  hedges: number[][],
): Settlement['trees'] {
  return [
    ...groves.flatMap(([x, y, count], k) =>
      Array.from({ length: count }, (_, i): Settlement['trees'][number] => ({
        x: x + Math.cos(i * 2.4 + k) * 3.25 * Math.sqrt(i),
        y: y + Math.sin(i * 2.4 + k) * 2.65 * Math.sqrt(i),
        kind: i % 4 === 0 ? 'oak' : i % 3 ? 'maple' : 'birch',
        scale: 0.55 + 0.09 * ((k + i) % 4),
        pose: i % 3,
      })),
    ),
    ...hedges.flatMap(([x, y, u, v], k) => {
      const count = Math.ceil(Math.hypot(u - x, v - y) / 2.5);
      return Array.from(
        { length: count },
        (_, i): Settlement['trees'][number] => ({
          x: x + ((u - x) * i) / count + 0.55 * Math.cos(i),
          y: y + ((v - y) * i) / count + 0.7 * Math.sin(i + k),
          kind: i % 4 ? 'hazel' : 'bramble',
          scale: 0.64 + 0.12 * (i % 4),
          pose: i % 3,
        }),
      );
    }),
  ];
}
