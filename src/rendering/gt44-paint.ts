import { framePanel } from './dxi-lining';
import { BAVARIAN_LOCO_PAINT } from './bavarian-loco-paint';
import { LOCO_PAINT } from './loco-paint';
import type { Part } from './modular/assembly';

export const GT44_PAINT = {
  ...BAVARIAN_LOCO_PAINT,
  rim: 0x65645a,
  tyre: 0x817d70,
  rod: 0x706c60,
  pin: 0xa39a81,
  steel: 0xbabfb3,
  roof: 0x292a2b,
  wood: 0x443832,
  glass: 0x555d58,
};

type Shape = Part['shapes'][number];

export function wheelFinish(q: Shape) {
  const color =
    q.color === LOCO_PAINT.motion ? GT44_PAINT.tyre : GT44_PAINT.green;
  return { ...q, color };
}

export function lampFinish(q: Shape) {
  return q.color === LOCO_PAINT.black
    ? { ...q, color: GT44_PAINT.green, material: 'locomotivePaint' as const }
    : q;
}

export function linedPanel(...args: Parameters<typeof framePanel>) {
  return framePanel(...args).map((q) =>
    q.kind === 'tube' ? { ...q, radius: 0.015, color: GT44_PAINT.lining } : q,
  );
}
