import { networkLevel } from '../../levels/catalog';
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
export const BED_COLORS = { sand: 0xb5a185, ballast: 0x8e7c68 };

export function edgeBedKind(edgeId: string, n?: Network): BedKind {
  const explicit = n?.edges[edgeId]?.bed;
  if (explicit) return explicit;
  const bed = n && networkLevel(n)?.map.bed;
  if (!bed) return 'ballast';
  if (!bed.exceptions.includes(edgeId)) return bed.base;
  return bed.base === 'sand' ? 'ballast' : 'sand';
}

function approachBed(base: BedStrip, x: number, reverse: boolean): BedStrip[] {
  const decreasing =
    sample(base.geometry, 0).x > sample(base.geometry, base.high).x;
  let lo = 0,
    hi = base.high;
  for (let i = 0; i < 20; i++) {
    const d = (lo + hi) / 2;
    if (sample(base.geometry, d).x < x !== decreasing) lo = d;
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

function sandLimits(n: Network) {
  const limits = new Map<string, { x: number; reverse: boolean }>();
  for (const rule of networkLevel(n)?.map.bed?.limits ?? []) {
    const node = n.nodes[rule.node];
    if (!node) continue;
    let x = node.point.x;
    if (rule.turnoutEdge) {
      const edge = n.edges[rule.turnoutEdge];
      const fork = n.switches.find((sw) => sw.nodeId === rule.node);
      if (!fork || !edge) continue;
      const span = turnoutVisualExtent(n, fork, edge.id);
      x = sample(
        edge.geometry,
        edge.to === rule.node ? edge.geometry.length - span : span,
      ).x;
    }
    for (const id of rule.edges)
      limits.set(id, {
        x: x + rule.offset,
        reverse: rule.reverse?.includes(id) ?? false,
      });
  }
  return limits;
}

export function trackBedPlan(n: Network): BedStrip[] {
  const limits = sandLimits(n);
  return Object.values(n.edges).flatMap((edge): BedStrip[] => {
    const base: BedStrip = {
      geometry: edge.geometry,
      kind: edgeBedKind(edge.id, n),
      low: 0,
      high: edge.geometry.length,
      alpha: 1,
    };
    const limit = limits.get(edge.id);
    if (limit) return approachBed(base, limit.x, limit.reverse);
    const transition = networkLevel(n)?.map.bed?.transitions[edge.id];
    if (!transition) return [base];
    return transitionStrips(base, transition);
  });
}

function transitionStrips(base: BedStrip, transition: 'start' | 'end') {
  const length = Math.min(12, base.high);
  return [
    base,
    ...Array.from({ length: 24 }, (_, i) => ({
      ...base,
      kind: 'sand' as const,
      low:
        transition === 'start'
          ? (i * length) / 24
          : base.high - ((i + 1) * length) / 24,
      high:
        transition === 'start'
          ? ((i + 1) * length) / 24
          : base.high - (i * length) / 24,
      alpha: 1 - (i + 0.5) / 24,
    })),
  ];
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
