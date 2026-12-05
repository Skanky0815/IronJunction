import { wagonRunningGear } from './goods-wagon-running-gear';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { PW } from './pw-spec';

export function pwRunningGear() {
  return wagonRunningGear(PW.axleBase)
    .filter((p) => !p.id.includes('wheel-spokes:'))
    .map((p) => ({
      ...p,
      id: p.id.replace('g10:', 'pw:'),
      parent: 'pw',
      shapes: p.id.startsWith('g10:wheel:')
        ? [...p.shapes, solidDisc(p.id)]
        : p.shapes,
    }));
}
function solidDisc(id: string) {
  const side = Number(id.split(':').at(-1)),
    y = side * 0.75;
  return tube(
    point(0, y - 0.055, 0.5),
    point(0, y + 0.055, 0.5),
    0.413,
    0x3c4239,
  );
}
