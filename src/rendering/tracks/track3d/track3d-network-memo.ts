import type { Network } from '../../../shared/types';

const signature = (n: Network) =>
  (n.stations?.[0]?.id ?? '') +
  '|' +
  Object.values(n.edges)
    .map((e) => `${e.id}:${e.geometry.length.toFixed(3)}`)
    .join('|');

export function memoByNetwork<T>(build: (n: Network) => T) {
  const cache = new WeakMap<Network, T>();
  return (n: Network): T => {
    const known = cache.get(n);
    if (known !== undefined) return known;
    const result = build(n);
    cache.set(n, result);
    return result;
  };
}

export function networkMemo<T>(build: (n: Network) => T) {
  let last: { key: string; value: T } | null = null;
  return memoByNetwork((n) => {
    const key = signature(n);
    if (last?.key !== key) last = { key, value: build(n) };
    return last.value;
  });
}

export function switchGeometryKey(
  n: Network,
  sw: { id: string; nodeId: string; stem: string; branches: string[] },
) {
  const at = (id: string) => {
    const p = n.nodes[id]?.point;
    return p ? `${p.x.toFixed(3)},${p.y.toFixed(3)}` : '-';
  };
  return [sw.stem, ...sw.branches]
    .map((id) => {
      const e = n.edges[id];
      return `${id}:${at(e.from)}:${at(e.to)}:${e.geometry.length.toFixed(3)}`;
    })
    .concat(sw.id, at(sw.nodeId))
    .join('|');
}
