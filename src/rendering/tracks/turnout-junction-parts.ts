import { switchHeight } from '../../simulation/track-height';
import type { Graphics } from '../scene';
import type { Network, Point, Switch, TrackEdge } from '../../shared/types';
import { point } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import { outlineStrip } from './slip/slip-map-parts';
import { tongueOutline, tonguePoint } from './slip/slip-tongues';
import type { TongueSpec } from './slip/slip-tongues';
import { RAIL_PROFILE } from './track3d/track3d-profile';
import { tongueBranchTravel } from './tongue-motion';
import { turnoutJunction } from './turnout-junction';
import type { TurnoutJunction } from './turnout-junction';
import type { RunningRailColors } from './trackwork';

const ATTACH = 2;

const mix = (a: Point, b: Point, t: number) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

const branchOf = (t: TongueSpec) => (t.route.id === 'A' ? 0 : 1);

export function junctionOf(n: Network, sw: Switch) {
  return turnoutJunction(n, sw);
}

export function junctionRailGaps(n: Network, e: TrackEdge) {
  return n.switches.flatMap((sw) => {
    const branch = sw.branches.indexOf(e.id),
      m = branch < 0 ? null : turnoutJunction(n, sw);
    if (!m) return [];
    const end = m.ends[branch],
      forward = e.from === sw.nodeId;
    return [
      forward
        ? { low: 0, high: end }
        : { low: e.geometry.length - end, high: e.geometry.length },
    ];
  });
}

export function junctionRailParts(n: Network): Part[] {
  return n.switches.flatMap((sw) => {
    const m = turnoutJunction(n, sw);
    return (m?.profiles ?? []).map((profile, i) => ({
      id: `turnout:${sw.id}:profile:${i}`,
      origin: point(0, 0, switchHeight(n, sw)),
      shapes: outlineStrip(profile.outline),
    }));
  });
}

const outlines = new WeakMap<TongueSpec, [Point[], Point[]]>();

function tongueAt(m: TurnoutJunction, t: TongueSpec, travel: number) {
  if (!outlines.has(t))
    outlines.set(t, [
      tongueOutline(t, m.closed(t, 'A')),
      tongueOutline(t, m.closed(t, 'C1')),
    ]);
  const [straight, curve] = outlines.get(t)!;
  return straight.map((p, i) => mix(p, curve[i], travel));
}

export function junctionTongues(
  n: Network,
  sw: Switch,
  elapsed: number | null,
): Point[][] {
  const m = turnoutJunction(n, sw);
  if (!m) return [];
  return m.tongues.map((t) =>
    tongueAt(m, t, tongueBranchTravel(sw, elapsed, branchOf(t))),
  );
}

export function junctionTongueParts(
  n: Network,
  sw: Switch,
  elapsed: number | null,
  colors?: Parameters<typeof outlineStrip>[1],
): Part[] {
  return junctionTongues(n, sw, elapsed).map((outline, i) => ({
    id: `tongue:${sw.id}:${i}`,
    origin: point(),
    shapes: outlineStrip(outline, colors, RAIL_PROFILE.height, 1),
  }));
}

export function junctionAttachment(
  n: Network,
  sw: Switch,
  branch: number,
  travel: number,
): Point | null {
  const m = turnoutJunction(n, sw);
  const t = m?.tongues.find((x) => branchOf(x) === branch);
  if (!m || !t) return null;
  return mix(
    tonguePoint(t, m.closed(t, 'A'), ATTACH),
    tonguePoint(t, m.closed(t, 'C1'), ATTACH),
    travel,
  );
}

function railPoly(g: Graphics, outline: Point[], colors: RunningRailColors) {
  g.poly(outline.flatMap((p) => [p.x, p.y]))
    .fill(colors.head)
    .stroke({ color: colors.side, width: 0.018, alignment: 0 });
}

export function drawJunctionRails(
  n: Network,
  g: Graphics,
  colors: RunningRailColors,
) {
  for (const sw of n.switches)
    for (const p of turnoutJunction(n, sw)?.profiles ?? [])
      railPoly(g, p.outline, colors);
}

export function drawJunctionTongues(
  n: Network,
  g: Graphics,
  colors: RunningRailColors,
  elapsed: number | null,
) {
  for (const sw of n.switches)
    for (const outline of junctionTongues(n, sw, elapsed))
      railPoly(g, outline, colors);
}
