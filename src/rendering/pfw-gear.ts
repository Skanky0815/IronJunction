import type { Part } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { PFW as G, pfwAdopt } from './pfw-spec';

export function pfwRunningGear(): Part[] {
  const middle = wagonRunningGear(0, false)
    .filter((p) => /:0(:|$)/.test(p.id))
    .map((p) => ({ ...p, id: p.id.replace(':0', ':2') }));
  return pfwAdopt([...wagonRunningGear(G.axleBase, true), ...middle]);
}
export const pfwMovingPart = (id: string) => id.includes(':wheel-spokes:');
