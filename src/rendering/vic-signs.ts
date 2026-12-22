import { VIC } from '../shared/vic-geometry';
import { locoIdentity } from './loco-plates';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import { point } from './modular/assembly';
import type { Container } from './scene';

export function vicNumber(number = VIC.serial) {
  const { serial } = locoIdentity(number);
  return {
    text: serial,
    x: -2.71,
    z: 2.25,
    size: 0.23 * Math.min(1, 4 / serial.length),
  };
}
export function vicSigns(
  obj: Container,
  angle: number,
  side: boolean,
  number?: string,
) {
  const { text, x, z, size } = vicNumber(number);
  const labels = wagonLegends(obj, angle, side, {
    x,
    y: 1.495,
    z: 2.63,
    height: 0.235,
    mark: 'baden',
  });
  for (const s of [-1, 1])
    labels.add(
      { text, fill: 0xffe6ae, anchor: [0.5, 0.5], slots: text.length },
      wallSpec(point(x, s * 1.532, z), angle, s, size / 32),
    );
  labels.mount();
}
