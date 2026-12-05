import type { Network } from '../../../shared/types';

const signature = (n: Network) =>
  Object.values(n.edges)
    .map((e) => `${e.id}:${e.geometry.length.toFixed(3)}`)
    .join('|');

export function networkMemo<T>(build: (n: Network) => T) {
  const direct = new WeakMap<Network, T>();
  let last: { key: string; value: T } | null = null;
  return (n: Network): T => {
    const known = direct.get(n);
    if (known !== undefined) return known;
    const key = signature(n);
    if (last?.key !== key) last = { key, value: build(n) };
    direct.set(n, last.value);
    return last.value;
  };
}
