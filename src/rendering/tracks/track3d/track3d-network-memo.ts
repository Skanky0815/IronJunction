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
