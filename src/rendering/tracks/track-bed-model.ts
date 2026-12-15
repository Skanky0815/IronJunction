import type { Network, TrackGeometry } from '../../shared/types';
import { offsetSample } from '../../simulation/geometry';

export type BedKind = 'sand' | 'ballast';
export type BedStrip = {
  geometry: TrackGeometry;
  kind: BedKind;
  low: number;
  high: number;
  alpha: number;
};
const STATION_EDGES = new Set([
  'g0',
  'g1w',
  'g1e',
  'g1',
  'g2',
  'g3',
  'g4',
  'g4o',
  'goodsShed',
  'ab',
  'ab2',
  'cd',
  'cd2',
  'g1x',
  'g2w',
  'ekwSlip',
  'ekwLead',
  'bwLead',
  'shed',
  'shedTwo',
  'shedLead',
  'standby',
  'coalLead',
  'smokebox',
  'dwwMid',
  'coal',
]);
export const BED_COLORS = { sand: 0xb5a185, ballast: 0x8e7c68 };

const kleinwalde = (n?: Network) => n?.stations?.[0]?.id === 'kw';

export function edgeBedKind(edgeId: string, n?: Network): BedKind {
  if (kleinwalde(n)) return edgeId === 'line' ? 'ballast' : 'sand';
  return STATION_EDGES.has(edgeId) ? 'sand' : 'ballast';
}

function hasTransition(n: Network, id: string) {
  return kleinwalde(n) ? id === 'line' : ['west', 'de'].includes(id);
}

export function trackBedPlan(n: Network): BedStrip[] {
  return Object.values(n.edges).flatMap((edge): BedStrip[] => {
    const base: BedStrip = {
      geometry: edge.geometry,
      kind: edgeBedKind(edge.id, n),
      low: 0,
      high: edge.geometry.length,
      alpha: 1,
    };
    if (!hasTransition(n, edge.id)) return [base];
    const length = Math.min(12, edge.geometry.length);
    return [
      base,
      ...Array.from({ length: 24 }, (_, i) => ({
        ...base,
        kind: 'sand' as const,
        low:
          edge.id === 'de'
            ? (i * length) / 24
            : edge.geometry.length - ((i + 1) * length) / 24,
        high:
          edge.id === 'de'
            ? ((i + 1) * length) / 24
            : edge.geometry.length - (i * length) / 24,
        alpha: 1 - (i + 0.5) / 24,
      })),
    ];
  });
}

export function trackBedPolygon(s: BedStrip, extra = 0) {
  const sides: number[][] = [[], []];
  const count = Math.max(1, Math.ceil((s.high - s.low) / 0.8));
  for (let i = 0; i <= count; i++) {
    const d = s.low + ((s.high - s.low) * i) / count;
    const p = offsetSample(s.geometry, d, 0);
    const rough = 0.035 * Math.sin(p.x * 2.3 + p.y * 1.7);
    const half = (s.kind === 'sand' ? 2.7 : 2.15) + extra + rough;
    for (const [j, side] of [-1, 1].entries()) {
      const q = offsetSample(s.geometry, d, side * half);
      sides[j].push(q.x, q.y);
    }
  }
  const right: number[] = [];
  for (let i = sides[1].length - 2; i >= 0; i -= 2)
    right.push(sides[1][i], sides[1][i + 1]);
  return [...sides[0], ...right];
}
