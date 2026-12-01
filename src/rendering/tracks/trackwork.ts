import { clearanceMarker } from '../../simulation/trackwork';
import { Graphics } from 'pixi.js';
import type { GameState, Network, TrackGeometry } from '../../shared/types';
import { offsetSample } from '../../simulation/geometry';
import { intersection, outward, TRACK_GAUGE } from '../../simulation/trackwork';
const HALF = TRACK_GAUGE / 2;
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
  low = 0,
  high = geometry.length,
  color = 0xc5c8bb,
  width = 0.18,
  skip: (d: number) => boolean = () => false,
) {
  let started = false;
  for (let d = low; d <= high + 0.001; d += 0.25) {
    const at = Math.min(d, high);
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
function corners(n: Network) {
  return n.crossings.flatMap((c) => {
    const [a, b] = c.members,
      ua = { x: Math.cos(a.angle), y: Math.sin(a.angle) },
      ub = { x: Math.cos(b.angle), y: Math.sin(b.angle) };
    const result = [];
    for (const oa of [-HALF, HALF])
      for (const ob of [-HALF, HALF]) {
        const p = offsetSample(n.edges[a.edgeId].geometry, a.distance, oa),
          q = offsetSample(n.edges[b.edgeId].geometry, b.distance, ob);
        const hit = intersection(
          { x: p.x - ua.x * 20, y: p.y - ua.y * 20 },
          { x: p.x + ua.x * 20, y: p.y + ua.y * 20 },
          { x: q.x - ub.x * 20, y: q.y - ub.y * 20 },
          { x: q.x + ub.x * 20, y: q.y + ub.y * 20 },
        );
        if (hit)
          result.push({
            a: {
              edgeId: a.edgeId,
              offset: oa,
              d:
                a.distance +
                (hit.point.x - p.x) * ua.x +
                (hit.point.y - p.y) * ua.y,
            },
            b: {
              edgeId: b.edgeId,
              offset: ob,
              d:
                b.distance +
                (hit.point.x - q.x) * ub.x +
                (hit.point.y - q.y) * ub.y,
            },
          });
      }
    return result;
  });
}
export function drawTrackwork(n: Network, g: Graphics) {
  for (const e of Object.values(n.edges)) {
    curve(g, e.geometry, 4.4, 0x939989, 0.75);
    curve(g, e.geometry, 0.85, 0x4c5c4c, 0.55);
  }
  for (const e of Object.values(n.edges))
    for (let d = 0; d < e.geometry.length; d += 0.65) {
      if (
        n.switches.some(
          (sw) =>
            sw.branches.includes(e.id) &&
            (e.from === sw.nodeId ? d : e.geometry.length - d) <
              n.turnouts.find((t) => t.switchId === sw.id)!.clearance[e.id],
        )
      )
        continue;
      const a = offsetSample(e.geometry, d, -1.3),
        b = offsetSample(e.geometry, d, 1.3);
      g.moveTo(a.x, a.y)
        .lineTo(b.x, b.y)
        .stroke({ color: 0x756d59, width: 0.24 });
    }
  for (const sw of n.switches) {
    const t = n.turnouts.find((t) => t.switchId === sw.id)!,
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
  const diamonds = corners(n);
  for (const e of Object.values(n.edges))
    for (const offset of [-HALF, HALF]) {
      const gaps: { low: number; high: number }[] = [];
      for (const sw of n.switches) {
        const branch = sw.branches.indexOf(e.id);
        if (branch < 0) continue;
        const t = n.turnouts.find((t) => t.switchId === sw.id)!,
          forward = e.from === sw.nodeId,
          inner = (branch === 0 ? t.side : -t.side) * HALF * (forward ? 1 : -1);
        if (Math.abs(offset - inner) < 0.001) {
          const frog = t.frogDistances[branch];
          for (const [a, b] of [
            [0, t.tongueLength],
            [frog - 0.35, frog + 0.35],
          ])
            gaps.push({
              low: forward ? a : e.geometry.length - b,
              high: forward ? b : e.geometry.length - a,
            });
        }
      }
      for (const pair of diamonds)
        for (const p of [pair.a, pair.b])
          if (p.edgeId === e.id && p.offset === offset)
            gaps.push({ low: p.d - 0.25, high: p.d + 0.25 });
      const skip = (d: number) => gaps.some((g) => d >= g.low && d <= g.high);
      rail(g, e.geometry, offset, 0, e.geometry.length, 0x48574c, 0.32, skip);
      rail(g, e.geometry, offset, 0, e.geometry.length, 0xc0c5b7, 0.14, skip);
    }
  for (const sw of n.switches) {
    const t = n.turnouts.find((t) => t.switchId === sw.id)!;
    for (let branch = 0; branch < 2; branch++) {
      const e = n.edges[sw.branches[branch]],
        forward = e.from === sw.nodeId,
        d = t.frogDistances[branch],
        guard =
          (branch === 0 ? -t.side : t.side) *
          (HALF - 0.18) *
          (forward ? 1 : -1),
        at = forward ? d : e.geometry.length - d;
      rail(g, e.geometry, guard, at - 3, at + 3, 0x49574c, 0.16);
    }
    const a = outward(
        n.edges[sw.branches[0]],
        sw.nodeId,
        t.frogDistances[0] + 2,
        t.side * HALF,
      ),
      b = outward(
        n.edges[sw.branches[1]],
        sw.nodeId,
        t.frogDistances[1] + 2,
        -t.side * HALF,
      );
    g.poly([t.frog.x, t.frog.y, a.x, a.y, b.x, b.y]).fill(0xc5c8b7);
  }
  for (const sw of n.switches) {
    const p = clearanceMarker(n, sw.id);
    for (let i = 0; i < 4; i++) {
      const a = -0.9 + i * 0.45,
        b = a + 0.45;
      g.moveTo(p.x + Math.cos(p.angle) * a, p.y + Math.sin(p.angle) * a)
        .lineTo(p.x + Math.cos(p.angle) * b, p.y + Math.sin(p.angle) * b)
        .stroke({ color: i % 2 ? 0xf9f3dd : 0xa14e3a, width: 0.65 });
    }
  }
  for (const c of n.crossings)
    for (const m of c.members)
      for (const side of [-1, 1])
        rail(
          g,
          n.edges[m.edgeId].geometry,
          side * (HALF - 0.2),
          m.distance - 3.5,
          m.distance + 3.5,
          0x405143,
          0.16,
        );
}
export function drawTongues(
  s: GameState,
  g: Graphics,
  highlightedSwitchId: string | null = null,
) {
  for (const sw of s.network.switches) {
    const t = s.network.turnouts.find((t) => t.switchId === sw.id)!;
    for (let branch = 0; branch < 2; branch++) {
      const e = s.network.edges[sw.branches[branch]],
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
      const highlighted = sw.id === highlightedSwitchId;
      g.stroke({
        color: closed ? (highlighted ? 0xe1d6a5 : 0xa2aaa0) : 0x525b50,
        width: highlighted ? 0.28 : 0.2,
      });
    }
    const p = outward(s.network.edges[sw.branches[0]], sw.nodeId, 2),
      nx = -Math.sin(p.angle),
      ny = Math.cos(p.angle);
    g.moveTo(p.x - nx * 0.6, p.y - ny * 0.6)
      .lineTo(p.x + nx * 0.6, p.y + ny * 0.6)
      .stroke({ color: 0x6d7965, width: 0.18 });
  }
}
