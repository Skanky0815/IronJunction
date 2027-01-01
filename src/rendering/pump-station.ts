import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';

const steel = 0x42433d;
const brass = 0xb69b62;
const pipe = (x: number, y: number, z = 0.62) => p(x, y, z);
const axis = (x: number) => p(x, 4.46, 1.19);
const dial = (y: number) => p(0.35, y, 1.41);

function reservoir(tar: boolean) {
  const paint = tar ? 0x403b35 : 0xb8b6a4;
  return [
    ...[-3.73, -1.72].flatMap((x) => [
      box(x - 0.25, 3.54, 0, 0.5, 1.84, 0.46, 0x95684b, 'hutBrick'),
      box(x - 0.29, 3.51, 0.46, 0.58, 1.9, 0.12, 0x958877, 'stone'),
      tube(axis(x - 0.045), axis(x + 0.045), 0.84, steel, 'iron'),
    ]),
    tube(axis(-4.34), axis(-1.11), 0.815, paint, 'iron'),
    ...[-4.34, -1.16].map((x) =>
      tube(axis(x), axis(x + 0.05), 0.83, steel, 'iron'),
    ),
    tube(p(-2.66, 4.46, 1.94), p(-2.66, 4.46, 2.2), 0.24, steel),
    tube(p(-2.66, 4.46, 2.2), p(-2.66, 4.46, 2.26), 0.28, paint),
    tube(p(-3.92, 4.46, 1.89), p(-3.92, 4.46, 2.37), 0.055, steel),
    tube(p(-3.92, 4.46, 2.36), p(-3.92, 4.46, 2.44), 0.104, steel),
  ];
}
function manifold() {
  return [
    tube(pipe(0.35, 3.96), pipe(0.35, 4.46), 0.076, steel),
    tube(pipe(0.35, 4.46), pipe(-1.11, 4.46), 0.076, steel),
    ...[-1.09, -0.73, -0.37].map((x) =>
      tube(pipe(x, 4.46), pipe(x + 0.045, 4.46), 0.129, steel),
    ),
    tube(pipe(-0.53, 4.46), pipe(-0.53, 4.46, 0.98), 0.042, brass),
    tube(pipe(-0.53, 4.46, 0.97), pipe(-0.53, 4.46, 1.01), 0.127, 0x883528),
    tube(p(0.35, 3.61, 1.08), p(0.35, 3.61, 1.36), 0.034, brass),
    tube(dial(3.55), dial(3.71), 0.173, steel),
    tube(dial(3.706), dial(3.73), 0.149, brass),
    tube(dial(3.73), dial(3.74), 0.13, 0xe3dcc0),
  ];
}
const station = manifold();
export const storage = [...station, ...reservoir(false)];
export const tarStorage = [...station, ...reservoir(true)];
export function pressure(angle: number, active: boolean) {
  const a = active ? 0.68 + 0.06 * Math.sin(angle) : 2.43;
  return [
    tube(
      dial(3.751),
      p(0.35 + 0.103 * Math.cos(a), 3.751, 1.41 + 0.103 * Math.sin(a)),
      0.013,
      0x852d22,
    ),
  ];
}
