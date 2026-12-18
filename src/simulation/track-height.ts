import type { Network, Point, Switch, TrackGeometry } from '../shared/types';

export function heightAt(g: TrackGeometry, distance: number) {
  const profile = g.profile;
  if (!profile?.length) return 0;
  if (distance <= profile[0][0]) return profile[0][1];
  for (let i = 1; i < profile.length; i++) {
    const [d1, h1] = profile[i];
    if (distance > d1) continue;
    const [d0, h0] = profile[i - 1];
    return h0 + ((h1 - h0) * (distance - d0)) / (d1 - d0 || 1);
  }
  return profile.at(-1)![1];
}

export function gradeAt(g: TrackGeometry, distance: number) {
  const step = 1;
  return (heightAt(g, distance + step) - heightAt(g, distance - step)) / 2;
}

export function nodeHeight(network: Network, nodeId: string) {
  const edge = Object.values(network.edges).find(
    (e) => e.from === nodeId || e.to === nodeId,
  );
  if (!edge) return 0;
  return heightAt(
    edge.geometry,
    edge.from === nodeId ? 0 : edge.geometry.length,
  );
}

export const switchHeight = (network: Network, sw: Switch) =>
  nodeHeight(network, sw.nodeId);

export function insideOutline(outline: Point[], p: Point) {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i],
      b = outline[j];
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    )
      hit = !hit;
  }
  return hit;
}

export function groundLevel(network: Network, p: Point) {
  return (
    network.levels?.find((level) => insideOutline(level.outline, p))?.height ??
    0
  );
}
