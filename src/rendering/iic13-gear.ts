import type { Part } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { IIC13 as G, iic13Adopt } from './iic13-spec';

export function iic13RunningGear(): Part[] {
  const middle = wagonRunningGear(0, false)
    .filter((p) => /:0(:|$)/.test(p.id))
    .map((p) => ({ ...p, id: p.id.replace(':0', ':2') }));
  return iic13Adopt([...wagonRunningGear(G.axleBase, true), ...middle]);
}
export const iic13MovingPart = (id: string) =>
  /^iic13:door:-?1$/.test(id) || id.includes(':wheel-spokes:');
