import type { Network } from '../shared/types';
export * from '../levels/westhafen/industries';
export function harbourNetwork(n: Network) {
  return !!n.quay;
}
