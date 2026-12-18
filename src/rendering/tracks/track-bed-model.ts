import { turnoutVisualExtent } from './map-track-ranges';
import type { Network, TrackGeometry } from '../../shared/types';
import { offsetSample, sample } from '../../simulation/geometry';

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
  return (
    n?.edges[edgeId]?.bed ?? (STATION_EDGES.has(edgeId) ? 'sand' : 'ballast')
  );
}

function hasTransition(n: Network, id: string) {
  return kleinwalde(n) ? id === 'line' : ['west', 'de'].includes(id);
}

function westApproachBed(
  base: BedStrip,
  x: number,
  reverse: boolean,
): BedStrip[] {
  let lo = 0,
    hi = base.high;
  for (let i = 0; i < 20; i++) {
    const d = (lo + hi) / 2;
    if (sample(base.geometry, d).x < x !== reverse) lo = d;
    else hi = d;
  }
  const split = (lo + hi) / 2;
  const sand: BedStrip = { ...base, kind: 'sand' };
  const transition = Array.from({ length: 12 }, (_, i) => ({
    ...sand,
    low: split + (reverse ? i : -i - 1) / 2,
    high: split + (reverse ? i + 1 : -i) / 2,
    alpha: 1 - (i + 0.5) / 12,
  }));
  return [
    reverse ? { ...sand, high: split } : { ...sand, low: split },
    reverse ? { ...base, low: split } : { ...base, high: split },
    ...transition,
  ];
}

function westSandLimit(n: Network) {
  if (!n.nodes.gh || !n.nodes.bwg || n.edges.gw?.to !== 'gh') return;
  const fork = n.switches.find((sw) => sw.nodeId === 'gh');
  if (!fork) return;
  const g = n.edges.gw.geometry;
  const end = g.length - turnoutVisualExtent(n, fork, 'gw');
  return sample(g, end).x - 12;
}

export function trackBedPlan(n: Network): BedStrip[] {
  const sandLimit = westSandLimit(n);
  return Object.values(n.edges).flatMap((edge): BedStrip[] => {
    const base: BedStrip = {
      geometry: edge.geometry,
      kind: edgeBedKind(edge.id, n),
      low: 0,
      high: edge.geometry.length,
      alpha: 1,
    };
    if (n.nodes.x2a && (edge.id === 'p1wk' || edge.id === 'p2wk'))
      return westApproachBed(base, n.nodes.x2a.point.x - 10, false);
    if (sandLimit !== undefined && (edge.id === 'gw' || edge.id === 'gx'))
      return westApproachBed(base, sandLimit, edge.id === 'gx');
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
