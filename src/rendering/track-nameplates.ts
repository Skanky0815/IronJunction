import type { Network } from '../shared/types';
import type { TrackMark } from '../levels/markings';
import { networkLevel } from '../levels/catalog';
import { nearest } from '../simulation/geometry';
import { stationTrackSpans } from '../simulation/operating-track-spans';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import { railAnchor } from './track-projection';

export const trackNameplates = memoByNetwork((n: Network) => {
  const marks: TrackMark[] = [...(networkLevel(n)?.map.markings?.tracks ?? [])];
  const spans = new Map(stationTrackSpans(n).map((s) => [s.edgeId, s]));
  const named = new Set(marks.map((m) => m.edge ?? m.id));
  for (const id of spans.keys())
    if (!named.has(id)) marks.push({ id, group: 'station' });
  return marks.flatMap((m) => {
    const edge = n.edges[m.edge ?? m.id];
    if (!edge) return [];
    const g = edge.geometry,
      span = spans.get(edge.id);
    const low = span?.low ?? 0,
      high = span?.high ?? g.length;
    const d =
      m.x === undefined
        ? low + (high - low) * (m.fraction ?? 0.5)
        : nearest(g, m).distance;
    const p = railAnchor(g, d);
    return [
      {
        id: m.id,
        text: m.text ?? edge.name,
        group: m.group,
        x: m.x ?? p.x,
        y: m.y ?? p.y,
        z: p.z,
      },
    ];
  });
});

export function trackPlateRows(
  screen: { x: number; y: number; group: string }[],
) {
  const result = screen.map((p) => p.y);
  for (const group of new Set(screen.map((p) => p.group))) {
    const indices = screen
      .flatMap((p, i) => (p.group === group ? [i] : []))
      .sort((i, j) => screen[i].y - screen[j].y);
    const rows: number[] = [];
    for (const i of indices)
      rows.push(Math.max(result[i], (rows.at(-1) ?? -Infinity) + 17));
    const shift = (rows.at(-1)! - result[indices.at(-1)!]) / 2;
    indices.forEach((i, j) => {
      result[i] = rows[j] - shift;
    });
  }
  return result;
}
