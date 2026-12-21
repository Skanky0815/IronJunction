import { networkLevel } from '../levels/catalog';
import type { Network } from '../shared/types';
export function sceneryEnabled() {
  if (typeof window === 'undefined') return true;
  return new URLSearchParams(window.location.search).get('kulisse') !== 'aus';
}

export function scenePlan(n: Network, enabled = sceneryEnabled()) {
  return enabled ? networkLevel(n)?.map.scenery : undefined;
}
