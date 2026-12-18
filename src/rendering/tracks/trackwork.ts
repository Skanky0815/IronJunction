import { scissorsGap, stationDiamondGap } from './slip/scissors';
import { slipFootprint, slipSwitchIds } from './slip/slip-map-frame';
import { FROG_REACH } from './frog-model';
import { drawDetailedFrog } from './frog-drawing';
import { TRACK_BED_WIDTH } from '../track-style';
import { clearanceMarkers } from '../clearance-marker-layout';
import type { Graphics } from '../scene';
import type {
  GameState,
  Network,
  Point,
  TrackGeometry,
} from '../../shared/types';
import { offsetSample } from '../../simulation/geometry';
import { turnoutJunction } from './turnout-junction';
import { drawJunctionRails, junctionRailGaps } from './turnout-junction-parts';
import { intersection, outward, TRACK_GAUGE } from '../../simulation/trackwork';
const HALF = TRACK_GAUGE / 2;
type Edge = Network['edges'][string];
type Switch = Network['switches'][number];
type Crossing = Network['crossings'][number];
type CrossingMember = Crossing['members'][number];
type DiamondCorner = { edgeId: string; offset: number; d: number };
type Gap = { low: number; high: number };
type RailStyle = {
  low?: number;
  high?: number;
  color?: number;
  width?: number;
  skip?: (d: number) => boolean;
};
export function curve(
  g: Graphics,
  geometry: TrackGeometry,
  width: number,
  color: number,
  alpha = 1,
) {
  g.moveTo(geometry.segments[0][0].x, geometry.segments[0][0].y);
  for (const p of geometry.segments)
    g.bezierCurveTo(p[1].x, p[1].y, p[2].x, p[2].y, p[3].x, p[3].y);
  g.stroke({ width, color, alpha });
}
function rail(
  g: Graphics,
  geometry: TrackGeometry,
  offset: number,
  {
    low = 0,
    high = geometry.length,
    color = 0xc5c8bb,
    width = 0.18,
    skip = () => false,
  }: RailStyle = {},
) {
  let started = false;
  const count = Math.ceil((high - low) / 0.25);
  for (let i = 0; i <= count; i++) {
    const at = count ? low + ((high - low) * i) / count : low;
    if (skip(at)) {
      if (started) g.stroke({ color, width });
      started = false;
      continue;
    }
    const p = offsetSample(geometry, at, offset);
    if (started) g.lineTo(p.x, p.y);
    else {
      g.moveTo(p.x, p.y);
      started = true;
    }
  }
  if (started) g.stroke({ color, width });
}
function turnoutOf(n: Network, sw: Switch) {
  return n.turnouts.find((t) => t.switchId === sw.id)!;
}
function unit(angle: number): Point {
  return { x: Math.cos(angle), y: Math.sin(angle) };
}
function line(p: Point, u: Point): [Point, Point] {
  return [
    { x: p.x - u.x * 20, y: p.y - u.y * 20 },
    { x: p.x + u.x * 20, y: p.y + u.y * 20 },
  ];
}
function diamondCorner(
  n: Network,
  [a, b]: [CrossingMember, CrossingMember],
  oa: number,
  ob: number,
) {
  const ua = unit(a.angle),
    ub = unit(b.angle);
  const p = offsetSample(n.edges[a.edgeId].geometry, a.distance, oa),
    q = offsetSample(n.edges[b.edgeId].geometry, b.distance, ob);
  const hit = intersection(...line(p, ua), ...line(q, ub));
  if (!hit) return null;
  const along = (origin: Point, u: Point) =>
    (hit.point.x - origin.x) * u.x + (hit.point.y - origin.y) * u.y;
  return {
    a: { edgeId: a.edgeId, offset: oa, d: a.distance + along(p, ua) },
    b: { edgeId: b.edgeId, offset: ob, d: b.distance + along(q, ub) },
  };
}
function corners(n: Network) {
  return n.crossings.flatMap((c) => {
    if (c.slip) return [];
    const result: { a: DiamondCorner; b: DiamondCorner }[] = [];
    for (const oa of [-HALF, HALF])
      for (const ob of [-HALF, HALF]) {
        const hit = diamondCorner(n, [c.members[0], c.members[1]], oa, ob);
        if (hit) result.push(hit);
      }
    return result;
  });
}
export function drawTrackwork(n: Network, g: Graphics, markers = true) {
  drawTrackBed(n, g);
  for (const e of Object.values(n.edges)) drawSleepers(n, g, e);
  for (const sw of n.switches) drawTurnoutSleepers(n, g, sw);
  drawTrackRails(n, g, undefined, false, markers);
}
export function drawTrackBed(n: Network, g: Graphics) {
  for (const e of Object.values(n.edges)) {
    curve(g, e.geometry, TRACK_BED_WIDTH, 0x939989, 0.75);
    curve(g, e.geometry, 0.85, 0x4c5c4c, 0.55);
  }
}
export function drawTrackRails(
  n: Network,
  g: Graphics,
  colors?: RunningRailColors,
  detailedFrogs = false,
  markers = true,
) {
  const diamonds = corners(n);
  for (const e of Object.values(n.edges))
    for (const offset of [-HALF, HALF])
      drawRail(n, g, e, offset, diamonds, colors, detailedFrogs);
  for (const sw of n.switches) {
    if (detailedFrogs && turnoutJunction(n, sw)) continue;
    if (detailedFrogs && colors) drawDetailedFrog(n, g, sw, colors);
    else drawFrog(n, g, sw);
  }
  if (detailedFrogs && colors) drawJunctionRails(n, g, colors);
  if (markers && !detailedFrogs)
    for (const p of clearanceMarkers(n)) drawClearanceMarker(g, p);
  for (const c of n.crossings)
    for (const m of c.members)
      for (const side of [-1, 1])
        rail(g, n.edges[m.edgeId].geometry, side * (HALF - 0.2), {
          low: m.distance - 3.5,
          high: m.distance + 3.5,
          color: 0x405143,
          width: 0.16,
        });
}
function insideTurnout(n: Network, e: Edge, d: number) {
  return n.switches.some(
    (sw) =>
      sw.branches.includes(e.id) &&
      (e.from === sw.nodeId ? d : e.geometry.length - d) <
        turnoutOf(n, sw).clearance[e.id],
  );
}
function drawSleepers(n: Network, g: Graphics, e: Edge) {
  for (let d = 0; d < e.geometry.length; d += 0.65) {
    if (insideTurnout(n, e, d)) continue;
    const a = offsetSample(e.geometry, d, -1.3),
      b = offsetSample(e.geometry, d, 1.3);
    g.moveTo(a.x, a.y)
      .lineTo(b.x, b.y)
      .stroke({ color: 0x756d59, width: 0.24 });
  }
}
function drawTurnoutSleepers(n: Network, g: Graphics, sw: Switch) {
  const t = turnoutOf(n, sw),
    normal = n.edges[sw.branches[0]],
    other = n.edges[sw.branches[1]];
  for (let d = 0; d < t.clearance[normal.id]; d += 0.65) {
    const p = outward(normal, sw.nodeId, d),
      q = outward(other, sw.nodeId, d),
      nx = -Math.sin(p.angle),
      ny = Math.cos(p.angle),
      shift = (q.x - p.x) * nx + (q.y - p.y) * ny,
      low = Math.min(-1.3, shift - 1.3),
      high = Math.max(1.3, shift + 1.3);
    g.moveTo(p.x + nx * low, p.y + ny * low)
      .lineTo(p.x + nx * high, p.y + ny * high)
      .stroke({ color: 0x756d59, width: 0.28 });
  }
}
function switchRailGaps(
  n: Network,
  e: Edge,
  offset: number,
  detailedFrogs: boolean,
): Gap[] {
  const gaps: Gap[] = [],
    slips = slipSwitchIds(n);
  for (const sw of n.switches) {
    const branch = sw.branches.indexOf(e.id);
    if (branch < 0 || slips.has(sw.id)) continue;
    if (detailedFrogs && turnoutJunction(n, sw)) continue;
    const t = turnoutOf(n, sw),
      forward = e.from === sw.nodeId,
      inner = (branch === 0 ? t.side : -t.side) * HALF * (forward ? 1 : -1);
    if (Math.abs(offset - inner) >= 0.001) continue;
    const frog = t.frogDistances[branch],
      reach = detailedFrogs ? FROG_REACH : 0.35;
    for (const [a, b] of [
      [0, t.tongueLength],
      [frog - reach, frog + reach],
    ])
      gaps.push({
        low: forward ? a : e.geometry.length - b,
        high: forward ? b : e.geometry.length - a,
      });
  }
  return gaps;
}
function drawRail(
  n: Network,
  g: Graphics,
  e: Edge,
  offset: number,
  diamonds: { a: DiamondCorner; b: DiamondCorner }[],
  colors: RunningRailColors | undefined,
  detailedFrogs: boolean,
) {
  const gaps = railGaps(n, e, offset, detailedFrogs, diamonds);
  const skip = (d: number) => gaps.some((g) => d >= g.low && d <= g.high);
  drawRunningRail(g, e.geometry, offset, skip, colors);
}
export function railGaps(
  n: Network,
  e: Edge,
  offset: number,
  detailedFrogs: boolean,
  diamonds = corners(n),
): Gap[] {
  const gaps = [
    ...switchRailGaps(n, e, offset, detailedFrogs),
    ...(detailedFrogs ? stationDiamondGap(n, e) : []),
    ...(detailedFrogs ? scissorsGap(n, e) : []),
    ...(detailedFrogs ? junctionRailGaps(n, e) : []),
    ...slipFootprint(n, e.id).map(([low, high]) => ({ low, high })),
  ];
  for (const pair of diamonds)
    for (const p of [pair.a, pair.b])
      if (p.edgeId === e.id && p.offset === offset)
        gaps.push({ low: p.d - 0.25, high: p.d + 0.25 });
  return gaps;
}
function drawFrog(n: Network, g: Graphics, sw: Switch) {
  const t = turnoutOf(n, sw);
  for (let branch = 0; branch < 2; branch++) {
    const e = n.edges[sw.branches[branch]],
      forward = e.from === sw.nodeId,
      d = t.frogDistances[branch],
      guard =
        (branch === 0 ? -t.side : t.side) * (HALF - 0.18) * (forward ? 1 : -1),
      at = forward ? d : e.geometry.length - d;
    rail(g, e.geometry, guard, {
      low: at - 3,
      high: at + 3,
      color: 0x49574c,
      width: 0.16,
    });
  }
  const wing = (branch: number, offset: number) =>
    outward(
      n.edges[sw.branches[branch]],
      sw.nodeId,
      t.frogDistances[branch] + 2,
      offset,
    );
  const a = wing(0, t.side * HALF),
    b = wing(1, -t.side * HALF);
  g.poly([t.frog.x, t.frog.y, a.x, a.y, b.x, b.y]).fill(0xc5c8b7);
}
function drawClearanceMarker(g: Graphics, p: Point & { angle: number }) {
  for (let i = 0; i < 4; i++) {
    const a = -0.9 + i * 0.45,
      b = a + 0.45;
    g.moveTo(p.x + Math.cos(p.angle) * a, p.y + Math.sin(p.angle) * a)
      .lineTo(p.x + Math.cos(p.angle) * b, p.y + Math.sin(p.angle) * b)
      .stroke({ color: i % 2 ? 0xf9f3dd : 0xa14e3a, width: 0.65 });
  }
}
export function drawTongues(
  s: GameState,
  g: Graphics,
  highlightedSwitchId: string | null = null,
) {
  for (const sw of s.network.switches) {
    const highlighted = sw.id === highlightedSwitchId;
    for (let branch = 0; branch < 2; branch++)
      drawTongue(s.network, g, sw, branch, highlighted);
    const p = outward(s.network.edges[sw.branches[0]], sw.nodeId, 2),
      nx = -Math.sin(p.angle),
      ny = Math.cos(p.angle);
    g.moveTo(p.x - nx * 0.6, p.y - ny * 0.6)
      .lineTo(p.x + nx * 0.6, p.y + ny * 0.6)
      .stroke({ color: 0x6d7965, width: 0.18 });
  }
}
function drawTongue(
  n: Network,
  g: Graphics,
  sw: Switch,
  branch: number,
  highlighted: boolean,
) {
  const t = turnoutOf(n, sw),
    e = n.edges[sw.branches[branch]],
    closed = sw.active === e.id,
    inner = (branch === 0 ? t.side : -t.side) * HALF;
  for (let d = 0.4; d <= t.tongueLength; d += 0.2) {
    const shift = closed
      ? 0
      : -Math.sign(inner) * 0.17 * (1 - d / t.tongueLength);
    const p = outward(e, sw.nodeId, d, inner + shift);
    if (d === 0.4) g.moveTo(p.x, p.y);
    else g.lineTo(p.x, p.y);
  }
  g.stroke({
    color: closed ? (highlighted ? 0xe1d6a5 : 0xa2aaa0) : 0x525b50,
    width: highlighted ? 0.28 : 0.2,
  });
}

export type RunningRailColors = {
  side: number;
  head: number;
  sideWidth: number;
};
export const STUDY_RAIL_COLORS: RunningRailColors = {
  side: 0x795b49,
  sideWidth: 0.24,
  head: 0xbfc0b6,
};
export function drawRunningRail(
  g: Graphics,
  geometry: TrackGeometry,
  offset: number,
  skip: (d: number) => boolean = () => false,
  colors: RunningRailColors = {
    side: 0x48574c,
    head: 0xc0c5b7,
    sideWidth: 0.32,
  },
) {
  rail(g, geometry, offset, {
    color: colors.side,
    width: colors.sideWidth,
    skip,
  });
  rail(g, geometry, offset, { color: colors.head, width: 0.14, skip });
}
