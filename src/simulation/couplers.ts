import type { Consist, GameState, Point } from '../shared/types';
import type { Command } from '../shared/protocol';
import { sample } from './geometry';
import { powered } from './engine-guards';
import { COUPLER_GAP, consistLength, locate } from './track';

export const COUPLING_REACH = COUPLER_GAP + 0.3;

export type CouplerPoint = Point & {
  key: string;
  kind: 'split' | 'couple';
  consistIds: string[];
  command: Command;
};
type End = Point & { consist: Consist; at: 'front' | 'rear' };

function pointAt(s: GameState, c: Consist, coordinate: number): Point {
  const p = locate(s.network, c.path, coordinate);
  const { x, y } = sample(s.network.edges[p.edgeId].geometry, p.distance);
  return { x, y };
}

function joints(s: GameState, c: Consist): CouplerPoint[] {
  let offset = 0;
  return c.vehicleIds.slice(0, -1).map((id, i) => {
    offset += s.vehicles[id].length + COUPLER_GAP;
    return {
      ...pointAt(s, c, c.head - offset + COUPLER_GAP / 2),
      key: `split:${c.id}:${i + 1}`,
      kind: 'split',
      consistIds: [c.id],
      command: { type: 'split', consistId: c.id, after: i + 1 },
    };
  });
}

function ends(s: GameState, c: Consist): End[] {
  return [
    { ...pointAt(s, c, c.head), consist: c, at: 'front' },
    {
      ...pointAt(s, c, c.head - consistLength(s, c)),
      consist: c,
      at: 'rear',
    },
  ];
}

function couplePoint(s: GameState, a: End, b: End): CouplerPoint | null {
  if (Math.hypot(a.x - b.x, a.y - b.y) > COUPLING_REACH) return null;
  const driver = [a, b].find((e) => powered(s, e.consist));
  if (!driver) return null;
  const ids = [a.consist.id, b.consist.id].sort();
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    key: `couple:${ids.join(':')}`,
    kind: 'couple',
    consistIds: ids,
    command: {
      type: 'couple',
      consistId: driver.consist.id,
      ...(driver.at === 'rear' ? { at: 'rear' as const } : {}),
    },
  };
}

function couplings(s: GameState, consists: Consist[]) {
  const all = consists.flatMap((c) => ends(s, c));
  const points: CouplerPoint[] = [];
  for (const [i, a] of all.entries())
    for (const b of all.slice(i + 1)) {
      if (a.consist === b.consist) continue;
      const point = couplePoint(s, a, b);
      if (point) points.push(point);
    }
  return points;
}

export function couplerPoints(s: GameState): CouplerPoint[] {
  const consists = s.consists.filter((c) => !c.offstage);
  return [...consists.flatMap((c) => joints(s, c)), ...couplings(s, consists)];
}

export function preferredCouplingEnd(
  s: GameState,
  c: Consist,
): 'front' | 'rear' {
  const points = couplings(
    s,
    s.consists.filter((other) => !other.offstage),
  ).filter((p) => p.consistIds.includes(c.id));
  return (
    ends(s, c).find((end) =>
      points.some(
        (p) => Math.hypot(end.x - p.x, end.y - p.y) <= COUPLING_REACH,
      ),
    )?.at ?? 'front'
  );
}
