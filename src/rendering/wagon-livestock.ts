import { a8Part } from './a8-body';
import { decks } from './a8-hatches';
import { point as p } from './modular/assembly';
import { tube } from './platform-primitives';

function lamb(i: number) {
  const wool = [0xe8dfc7, 0xd7cbb2, 0xe1d6be][i % 3],
    face = i % 3 ? 0x43332a : 0x79614b;
  const head = p(0.38, 0, i % 3 ? 0.77 : 0.66);
  return [
    tube(p(-0.34, 0, 0.54), p(0.26, 0, 0.54), 0.243, wool),
    tube(p(-0.405, 0, 0.55), p(0.32, 0, 0.55), 0.19, wool),
    tube(p(0.19, 0, 0.55), head, 0.127, wool),
    tube(head, p(0.54, 0, head.z - 0.155), 0.094, face),
    ...[-1, 1].flatMap((s) => [
      tube(head, p(0.335, s * 0.18, head.z - 0.03), 0.037, face),
      ...[-0.24, 0.21].map((x) =>
        tube(
          p(x, s * 0.125, 0.41),
          p(x + 0.025 * s, s * 0.13, 0.015),
          0.042,
          face,
        ),
      ),
    ]),
  ];
}
export function flock(shift: number) {
  return decks.flatMap((z, i) =>
    [-1, 1].flatMap((s) =>
      [-2.45, -1.75, -1.04, -0.35, 0.35, 1.04, 1.75, 2.45].map((x, j) => ({
        ...a8Part(
          `sheep:${i}:${s}:${j}`,
          lamb(i + j + s + 1),
          p(x + shift, s * 0.78, z),
        ),
        yaw: (s * Math.PI) / 2 + (j % 2 ? 0.11 : -0.11),
      })),
    ),
  );
}
