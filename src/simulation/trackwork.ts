import type {
  Network,
  Point,
  TrackCrossing,
  TrackEdge,
  TurnoutLayout,
} from '../shared/types';
import { bezier, offsetSample, sample } from './geometry';
export const TRACK_GAUGE = 1.435;
export const SWITCH_MARGIN = 5;
export const FOULING_SEPARATION = 4.5;
const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
const sub = (a: Point, b: Point) => ({ x: a.x - b.x, y: a.y - b.y });
export function intersection(a: Point, b: Point, c: Point, d: Point) {
  const ab = sub(b, a),
    cd = sub(d, c),
    det = cross(ab, cd);
  if (Math.abs(det) < 1e-10) return null;
  const t = cross(sub(c, a), cd) / det,
    u = cross(sub(c, a), ab) / det;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { point: { x: a.x + t * ab.x, y: a.y + t * ab.y }, t, u };
}
export function outward(
  edge: TrackEdge,
  nodeId: string,
  d: number,
  offset = 0,
) {
  const forward = edge.from === nodeId;
  const p = offsetSample(
    edge.geometry,
    forward ? d : edge.geometry.length - d,
    forward ? offset : -offset,
  );
  return { ...p, angle: p.angle + (forward ? 0 : Math.PI) };
}
export function buildTurnouts(n: Network): TurnoutLayout[] {
  return n.switches.map((sw) => {
    const normal = n.edges[sw.branches[0]],
      diverging = n.edges[sw.branches[1]];
    const tangent = outward(normal, sw.nodeId, 0).angle;
    const delta = sub(
      outward(diverging, sw.nodeId, 10),
      outward(normal, sw.nodeId, 10),
    );
    const side: 1 | -1 =
      cross({ x: Math.cos(tangent), y: Math.sin(tangent) }, delta) >= 0
        ? 1
        : -1;
    const limit = Math.min(
      normal.geometry.length,
      diverging.geometry.length,
      100,
    );
    let frog: TurnoutLayout['frog'] | null = null,
      frogDistances: [number, number] = [0, 0],
      clear = 0;
    let lastA = outward(normal, sw.nodeId, 0, (side * TRACK_GAUGE) / 2);
    const divPoints = [];
    for (let d = 0; d <= limit; d += 0.5)
      divPoints.push({
        d,
        p: outward(diverging, sw.nodeId, d, (-side * TRACK_GAUGE) / 2),
      });
    for (let d = 0.5; d <= limit; d += 0.5) {
      const a = outward(normal, sw.nodeId, d, (side * TRACK_GAUGE) / 2);
      if (!frog)
        for (let j = 1; j < divPoints.length; j++) {
          const hit = intersection(
            lastA,
            a,
            divPoints[j - 1].p,
            divPoints[j].p,
          );
          if (hit) {
            frog = hit.point;
            frogDistances = [
              d - 0.5 + hit.t * 0.5,
              divPoints[j - 1].d + hit.u * 0.5,
            ];
            break;
          }
        }
      const p = outward(normal, sw.nodeId, d),
        q = outward(diverging, sw.nodeId, d);
      if (!clear && Math.hypot(p.x - q.x, p.y - q.y) >= FOULING_SEPARATION)
        clear = d;
      lastA = a;
    }
    if (!frog || !clear)
      throw Error(`Weichengeometrie ${sw.id}: Herzstück/Freimeldepunkt fehlt.`);
    return {
      switchId: sw.id,
      tongueLength: 8,
      frog,
      frogDistances,
      side,
      clearance: {
        [sw.stem]: SWITCH_MARGIN,
        [normal.id]: Math.min(normal.geometry.length, clear + SWITCH_MARGIN),
        [diverging.id]: Math.min(
          diverging.geometry.length,
          clear + SWITCH_MARGIN,
        ),
      },
    };
  });
}
export function clearanceMarker(n: Network, switchId: string) {
  const sw = n.switches.find((sw) => sw.id === switchId)!;
  const layout = n.turnouts.find((t) => t.switchId === switchId)!;
  const a = outward(
    n.edges[sw.branches[0]],
    sw.nodeId,
    layout.clearance[sw.branches[0]] - SWITCH_MARGIN,
  );
  const b = outward(
    n.edges[sw.branches[1]],
    sw.nodeId,
    layout.clearance[sw.branches[1]] - SWITCH_MARGIN,
  );
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}
export function findCrossings(n: Network): TrackCrossing[] {
  const edges = Object.values(n.edges),
    result: TrackCrossing[] = [];
  for (let i = 0; i < edges.length; i++)
    for (let j = i + 1; j < edges.length; j++) {
      const a = edges[i],
        b = edges[j],
        sa = a.geometry.samples,
        sb = b.geometry.samples;
      const pa = sa.map((s) => bezier(a.geometry.segments[s.segment], s.t)),
        pb = sb.map((s) => bezier(b.geometry.segments[s.segment], s.t));
      for (let ai = 1; ai < sa.length; ai++)
        for (let bi = 1; bi < sb.length; bi++) {
          if (
            Math.max(pa[ai - 1].x, pa[ai].x) <
              Math.min(pb[bi - 1].x, pb[bi].x) ||
            Math.max(pb[bi - 1].x, pb[bi].x) <
              Math.min(pa[ai - 1].x, pa[ai].x) ||
            Math.max(pa[ai - 1].y, pa[ai].y) <
              Math.min(pb[bi - 1].y, pb[bi].y) ||
            Math.max(pb[bi - 1].y, pb[bi].y) < Math.min(pa[ai - 1].y, pa[ai].y)
          )
            continue;
          const hit = intersection(pa[ai - 1], pa[ai], pb[bi - 1], pb[bi]);
          if (!hit) continue;
          let da =
              sa[ai - 1].distance +
              hit.t * (sa[ai].distance - sa[ai - 1].distance),
            db =
              sb[bi - 1].distance +
              hit.u * (sb[bi].distance - sb[bi - 1].distance);
          for (let k = 0; k < 6; k++) {
            const p = sample(a.geometry, da),
              q = sample(b.geometry, db),
              u = { x: Math.cos(p.angle), y: Math.sin(p.angle) },
              v = { x: Math.cos(q.angle), y: Math.sin(q.angle) },
              det = cross(u, v);
            if (Math.abs(det) < 1e-6) break;
            const difference = sub(p, q);
            da -= cross(difference, v) / det;
            db -= cross(difference, u) / det;
          }
          if (
            da < 2 ||
            db < 2 ||
            da > a.geometry.length - 2 ||
            db > b.geometry.length - 2
          )
            continue;
          const p = sample(a.geometry, da),
            q = sample(b.geometry, db);
          if (
            Math.hypot(p.x - q.x, p.y - q.y) > 0.02 ||
            result.some(
              (c) => Math.hypot(c.point.x - p.x, c.point.y - p.y) < 0.5,
            )
          )
            continue;
          const sine = Math.abs(Math.sin(p.angle - q.angle));
          if (sine < 0.1)
            throw Error('Zu flache Kreuzung: besondere Bauform erforderlich.');
          const half = 3 / sine + SWITCH_MARGIN;
          result.push({
            id: `K${String(result.length + 1).padStart(2, '0')}`,
            name: 'Kreuzung Werksverbindung',
            point: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
            members: [
              {
                edgeId: a.id,
                distance: da,
                low: Math.max(0, da - half),
                high: Math.min(a.geometry.length, da + half),
                angle: p.angle,
              },
              {
                edgeId: b.id,
                distance: db,
                low: Math.max(0, db - half),
                high: Math.min(b.geometry.length, db + half),
                angle: q.angle,
              },
            ],
          });
        }
    }
  return result;
}
export function geometryIssues(n: Network): string[] {
  const issues: string[] = [];
  for (const e of Object.values(n.edges)) {
    const g = e.geometry,
      a = sample(g, 0),
      b = sample(g, g.length),
      p = n.nodes[e.from].point,
      q = n.nodes[e.to].point;
    if (
      Math.hypot(a.x - p.x, a.y - p.y) > 0.001 ||
      Math.hypot(b.x - q.x, b.y - q.y) > 0.001
    )
      issues.push(`${e.id}: Geometrie passt nicht zur Topologie`);
    const minimum = ['saw', 'mine', 'works'].includes(e.id) ? 100 : 190;
    if (g.minRadius !== null && g.minRadius < minimum - 0.5)
      issues.push(`${e.id}: Radius ${g.minRadius.toFixed(1)} m < ${minimum} m`);
    for (let i = 1; i < g.segments.length; i++) {
      const prev = g.segments[i - 1],
        next = g.segments[i];
      const u = sub(prev[3], prev[2]),
        v = sub(next[1], next[0]);
      if (Math.abs(Math.atan2(cross(u, v), u.x * v.x + u.y * v.y)) > 1e-5)
        issues.push(`${e.id}: Tangentensprung`);
    }
  }
  for (const sw of n.switches) {
    const stem = outward(n.edges[sw.stem], sw.nodeId, 0).angle + Math.PI;
    for (const id of sw.branches) {
      const angle = outward(n.edges[id], sw.nodeId, 0).angle;
      if (
        Math.abs(Math.atan2(Math.sin(angle - stem), Math.cos(angle - stem))) >
        1e-5
      )
        issues.push(`${sw.id}: Tangentensprung am Abzweig`);
    }
  }
  return issues;
}
