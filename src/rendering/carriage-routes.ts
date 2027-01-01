import { networkLevel } from '../levels/catalog';
import { roadPlan } from './road-plan';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import type { Network } from '../shared/types';
import { composite, line, sample } from '../simulation/geometry';
import type { Cubic, Point } from '../shared/types';
import type { Road } from '../levels/roads';

export const carriageSpeed = 1.45;
type Junction = Point & { links: Set<Junction> };
type Street = { from: number; to: number; at: number; nodes: Junction[] };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
function axes(roads: Road[], vertical: boolean): Street[] {
  const x = vertical ? 'y' : 'x';
  const y = vertical ? 'x' : 'y';
  return roads.flatMap(({ points, width, crossings }) => {
    if (crossings?.length || points.length !== 2 || width < 5 || width > 8)
      return [];
    const [a, b] = points;
    if (Math.abs(a[y] - b[y]) > 0.01 || distance(a, b) < 18) return [];
    return [
      {
        from: Math.min(a[x], b[x]),
        to: Math.max(a[x], b[x]),
        at: a[y],
        nodes: [],
      },
    ];
  });
}
function connect(s: Street, axis: 'x' | 'y') {
  s.nodes.sort((a, b) => a[axis] - b[axis]);
  for (let i = 1; i < s.nodes.length; i++) {
    const a = s.nodes[i - 1],
      b = s.nodes[i];
    if (distance(a, b) < 14) continue;
    a.links.add(b);
    b.links.add(a);
  }
}
function junctions(roads: Road[]) {
  const across = axes(roads, false),
    along = axes(roads, true);
  const nodes = new Map<string, Junction>();
  for (const h of across)
    for (const v of along) {
      const x = v.at,
        y = h.at;
      if (x < h.from - 4 || x > h.to + 4 || y < v.from - 4 || y > v.to + 4)
        continue;
      const key = x + ':' + y;
      const p = nodes.get(key) ?? { x, y, links: new Set<Junction>() };
      nodes.set(key, p);
      h.nodes.push(p);
      v.nodes.push(p);
    }
  for (const h of across) connect(h, 'x');
  for (const v of along) connect(v, 'y');
  return [...nodes.values()];
}
function routes(start: Junction, next: Junction) {
  const paths: Junction[][] = [];
  let budget = 500;
  function search(path: Junction[]) {
    if (--budget < 0 || paths.length >= 12 || path.length > 20) return;
    for (const n of path[path.length - 1].links) {
      if (n === start && path.length >= 4) paths.push(path);
      else if (!path.includes(n)) search([...path, n]);
    }
  }
  search([start, next]);
  return paths;
}
function toward(a: Point, b: Point, d: number) {
  const k = d / distance(a, b);
  return { x: a.x + k * (b.x - a.x), y: a.y + k * (b.y - a.y) };
}
function track(path: Point[]) {
  const pieces: Cubic[] = [];
  for (const [i, p] of path.entries()) {
    const prev = path[(i + path.length - 1) % path.length],
      next = path[(i + 1) % path.length];
    const a = toward(p, prev, 6),
      b = toward(p, next, 6);
    pieces.push(line(toward(prev, p, 6), a));
    pieces.push([a, toward(p, prev, 2.69), toward(p, next, 2.69), b]);
  }
  return composite([...pieces.slice(2), ...pieces.slice(0, 2)]);
}
function districts(roads: Road[]) {
  const free = new Set(junctions(roads));
  const groups: Junction[][] = [];
  for (const node of free) {
    const group = [node];
    free.delete(node);
    for (const current of group)
      for (const other of current.links)
        if (free.delete(other)) group.push(other);
    if (group.length >= 4) groups.push(group);
  }
  return groups.sort((a, b) => b.length - a.length);
}
function carriageRoute(nodes: Junction[]) {
  for (const start of nodes)
    for (const next of start.links) {
      const paths = routes(start, next);
      if (!paths.length) continue;
      const g = track(paths.flat());
      return (time: number) =>
        sample(
          g,
          ((((time - 36000) * carriageSpeed) % g.length) + g.length) % g.length,
        );
    }
}

export const carriageTrips = memoByNetwork((n: Network) => {
  const scenery = networkLevel(n)?.map.scenery;
  const blocks = scenery?.settlement?.urban?.paving?.roads ?? [];
  const roads: Road[] = blocks.map(([x, y, w, h]) => ({
    width: Math.min(w, h),
    points:
      w > h
        ? [
            { x, y: y + h / 2 },
            { x: x + w, y: y + h / 2 },
          ]
        : [
            { x: x + w / 2, y },
            { x: x + w / 2, y: y + h },
          ],
  }));
  const streets = roadPlan(n).routes.filter((r) => r.modelled);
  const routes = roads.length ? roads : streets;
  return districts(routes)
    .flatMap((group) => {
      const route = carriageRoute(group);
      return route
        ? [{ north: group[0].y, route, z: roads.length ? 0.04 : 0.044 }]
        : [];
    })
    .slice(0, 2)
    .sort((a, b) => a.north - b.north);
});
