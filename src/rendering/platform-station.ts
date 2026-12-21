import { facilities } from '../levels/catalog';
import type { PlatformPlan, PlatformFurniture } from '../levels/platforms';
import type { Network, PlatformStrip } from '../shared/types';
import { groundLevel } from '../simulation/track-height';
import { sample } from '../simulation/geometry';
import { point } from './modular/assembly';
import {
  PLATFORM_HEIGHT,
  PLATFORM_SEGMENT as STEP,
  PLATFORM_RAMP as RAMP,
} from './platform-deck';
import type { PlatformKind, PlatformPlacement } from './platform-model';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';

type Deck = { start: number; count: number; y: number; z: number };
function placement(
  kind: PlatformKind,
  x: number,
  y: number,
  z: number,
  angle = 0,
): PlatformPlacement {
  return { kind, origin: point(x, y, z), angle };
}

function boardLimits(n: Network, edge: string, y: number) {
  const g = n.edges[edge]?.geometry;
  if (!g) return;
  const xs = n.stopMarkers
    .filter(
      (m) => m.platform && m.kind === 'stop' && m.position.edgeId === edge,
    )
    .map((m) => Math.round(sample(g, m.position.distance).x * 1e6) / 1e6);
  if (xs.length < 2) return;
  return { west: Math.min(...xs), east: Math.max(...xs), y };
}

function dimensions(n: Network, plan: PlatformPlan, strips: PlatformStrip[]) {
  if ('center' in plan)
    return {
      start: plan.center.x - (plan.segments * STEP) / 2,
      count: plan.segments,
      y: plan.center.y,
    };
  const limits =
    'strip' in plan
      ? strips.find((s) => s.id === plan.strip)
      : boardLimits(n, plan.boards, plan.y);
  if (!limits) return;
  const { west, east, y } = limits;
  const open = plan.westEnd === 'open' || plan.eastEnd === 'open';
  const count = Math.floor((east - west - (open ? 0 : 2 * RAMP)) / STEP);
  const start =
    plan.westEnd === 'open'
      ? west
      : plan.eastEnd === 'open'
        ? east - count * STEP
        : (west + east - count * STEP) / 2;
  return { start, count, y };
}

function furniture({ start, count, y, z }: Deck, item: PlatformFurniture) {
  const length = count * STEP;
  return item.offsets.flatMap((offset) => {
    const step = item.repeat;
    const size = step && step > 0 ? Math.ceil((length - offset) / step) : 1;
    return Array.from({ length: size }, (_, i) => offset + i * (step ?? 0))
      .filter((d) => d >= 0 && d < length)
      .map((d) =>
        placement(
          item.kind,
          start + d,
          y + (item.dy ?? 0),
          z + PLATFORM_HEIGHT,
          item.angle,
        ),
      );
  });
}

function buildDeck(deck: Deck, plan: PlatformPlan) {
  const { start, count, y, z } = deck;
  const end = start + count * STEP;
  const parts: PlatformPlacement[] = [];
  const extra = typeof plan.westEnd === 'object' ? plan.westEnd.segments : 0;
  const after = typeof plan.eastEnd === 'object' ? plan.eastEnd.segments : 0;
  for (let i = -extra; i < count + after; i++) {
    const x = start + (i + 0.5) * STEP;
    const crossing = plan.crossings?.find((c) => Math.abs(c.x - x) < 0.001);
    const kind: PlatformKind = crossing
      ? `${plan.surface}-access`
      : plan.surface;
    parts.push(placement(kind, x, y, z));
    if (crossing) parts.push(placement('crossing', crossing.x, crossing.y, z));
  }
  if (!plan.westEnd) parts.push(placement('ramp', start - RAMP / 2, y, z));
  if (!plan.eastEnd)
    parts.push(placement('ramp', end + RAMP / 2, y, z, Math.PI));
  for (const item of plan.furniture ?? []) parts.push(...furniture(deck, item));
  return parts;
}

export const stationPlatform = memoByNetwork((n: Network) => {
  const strips = n.stations?.flatMap((st) => st.platforms ?? []) ?? [];
  const plans: PlatformPlan[] = [...(facilities(n)?.platforms ?? [])];
  for (const s of strips)
    if (!plans.some((p) => 'strip' in p && p.strip === s.id))
      plans.push({ strip: s.id, surface: 'paved' });
  return plans.flatMap((plan) => {
    if (plan.tracks?.some((id) => !n.edges[id])) return [];
    const d = dimensions(n, plan, strips);
    if (!d || d.count < 1) return [];
    const z = groundLevel(n, { x: d.start + (d.count * STEP) / 2, y: d.y });
    return buildDeck({ ...d, z }, plan);
  });
});

export function platformBase(network: Network) {
  return stationPlatform(network)[0]?.origin.z ?? 0;
}

export function isBoardingSegment(p: PlatformPlacement) {
  return (
    p.kind === 'gravel' ||
    p.kind === 'paved' ||
    p.kind === 'gravel-access' ||
    p.kind === 'paved-access'
  );
}
