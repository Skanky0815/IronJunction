import { createLightSet } from './light-sources';
import type { LightSet } from './light-sources';

const sets = new WeakMap<object, LightSet>();

export function lightSetOf(world: object) {
  let set = sets.get(world);
  if (!set) {
    set = createLightSet();
    sets.set(world, set);
  }
  return set;
}
