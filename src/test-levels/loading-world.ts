import { HOUR, INDUSTRIES } from '../simulation/industries';
import { createWorld } from '../simulation/world';

export const LOADING_START =
  Math.max(...INDUSTRIES.map((site) => site.loading[0][0])) * HOUR;

export function loadingWorld() {
  const s = createWorld();
  s.time = LOADING_START;
  return s;
}
