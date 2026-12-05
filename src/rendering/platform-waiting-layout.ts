import { point } from './modular/assembly';
export function platformWaitingAnchors(
  height: number,
  width: number,
  length: number,
) {
  return Object.fromEntries(
    [-0.375, -0.135, 0.135, 0.375].flatMap((x, i) =>
      [-1, 1].map((side, j) => [
        `waiting:${i * 2 + j}`,
        point(x * length, side * width * 0.2375, height),
      ]),
    ),
  );
}
