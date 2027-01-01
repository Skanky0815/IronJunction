import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

type Rack = {
  deckEnd: number;
  start: number;
  end: number;
  pitch: number;
  rows: number;
};
const sides = [-1, 1];
const red = 0x823f2b,
  edge = 0xa4583b;

function braces(a: number, b: number, y: number) {
  return sides.flatMap((s) => {
    const start = s > 0 ? 1.39 : 2.41,
      end = 3.8 - start,
      center = y + s * 0.012;
    const face = (offset: number) => [
      point(a, center + offset, start - 0.033),
      point(b, center + offset, end - 0.033),
      point(b, center + offset, end + 0.033),
      point(a, center + offset, start + 0.033),
    ];
    const front = face(-0.011),
      back = face(0.011);
    return [
      surface(front, red),
      surface([...back].reverse(), red),
      surface([front[3], front[2], back[2], back[3]], edge),
      surface([back[0], back[1], front[1], front[0]], red),
    ];
  });
}

function rail({ start, end, pitch, rows }: Rack, s: number) {
  const y = s * 1.25,
    mid = (start + end) / 2;
  return [
    ...[1.34, 2.4].map((z) =>
      box(start, y - 0.035, z, end - start, 0.07, 0.07, red),
    ),
    ...[start, mid, end].map((x) =>
      box(x - 0.035, y - 0.042, 1.29, 0.07, 0.084, 1.19, red),
    ),
    ...braces(start, mid, y),
    ...braces(mid, end, y),
    ...Array.from({ length: rows }, (_, i) =>
      seat(start + pitch * (i + 0.5), s),
    ).flat(),
  ];
}

function seat(x: number, s: number) {
  const y = 1.22 * s;
  return [
    box(x - 0.022, y - 0.025, 1.3, 0.044, 0.05, 1.16, red),
    ...[-1, 0, 1].map((i) =>
      box(
        x + i * 0.153 - 0.077,
        y - s * (0.048 + 0.025 * Math.abs(i)) - 0.04,
        2.41,
        0.154,
        0.08,
        0.04,
        edge,
      ),
    ),
    box(x - 0.023, y + s * 0.049 - 0.01, 2.39, 0.046, 0.02, 0.046, 0xc38963),
  ];
}

function floor({ deckEnd, start, end, pitch, rows }: Rack) {
  return [
    box(
      start - 0.06,
      -1.28,
      1.2,
      deckEnd - start + 0.06,
      2.56,
      0.105,
      0x302e2a,
      'roofingFelt',
    ),
    ...Array.from({ length: rows - 1 }, (_, i) => {
      const x = start + (i + 1) * pitch;
      return sides.map((s) =>
        box(x - 0.04, s * 0.65 - 0.23, 1.305, 0.08, 0.46, 0.032, red),
      );
    }).flat(),
    ...[start, end].map((x) =>
      box(x - 0.042, -1.24, 1.3, 0.084, 2.48, 1.17, 0x542e23, 'wagonWood'),
    ),
  ];
}

export function bareRack(r: Rack): Part[] {
  const part = (id: string, shapes: Part['shapes']): Part => ({
    id: 'topf:' + id,
    parent: 'topf',
    origin: point(),
    shapes,
  });
  const length = r.end - r.start;
  return [
    part('bare-floor', floor(r)),
    ...sides.map((s) => part('bare-rack:' + s, rail(r, s))),
    part(
      'bare-stays',
      sides.map((s) => {
        const x = r.start + length * (0.5 + s / r.rows);
        return tube(point(x, 0, 1.305), point(x, 0, 2.47), 0.023, red);
      }),
    ),
  ];
}
