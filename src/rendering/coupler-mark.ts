import type { CouplerPoint } from '../simulation/couplers';

export function couplerMark(kind: CouplerPoint['kind'], active: boolean) {
  const radius = active ? 7 : 5;
  return {
    radius,
    dot: radius * 0.4,
    width: active ? 3 : 2,
    color: kind === 'split' ? 0xb7472a : 0x2f6b3f,
    fill: { color: 0xf6f1e4, alpha: 0.95 },
  };
}
