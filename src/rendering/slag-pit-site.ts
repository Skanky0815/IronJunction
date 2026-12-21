import { heightAt } from '../simulation/track-height';
import { point, project } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import type { Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { slagPitSpans, PIT_LENGTH } from '../simulation/slag-pit';

export function slagPitSites(network: Network) {
  return slagPitSpans(network).map(({ edgeId, low, high }) => {
    const g = network.edges[edgeId].geometry,
      d = (low + high) / 2;
    return { ...sample(g, d), z: heightAt(g, d), low, high, edgeId };
  });
}
export function slagPitSite(network: Network, edgeId?: string) {
  const sites = slagPitSites(network).filter(
    (p) => edgeId === undefined || p.edgeId === edgeId,
  );
  return sites.length === 1 ? sites[0] : null;
}

export function pitTerrain(network: Network, height: (p: Point) => number) {
  const pits = slagPitSites(network).map((site) => ({
    ...site,
    c: Math.cos(site.angle),
    s: Math.sin(site.angle),
  }));
  if (!pits.length) return height;
  return (p: Point) => {
    for (const pit of pits) {
      const x = p.x - pit.x,
        y = p.y - pit.y;
      if (
        Math.abs(x) < 10 &&
        Math.abs(y) < 10 &&
        Math.abs(x * pit.c + y * pit.s) < PIT_LENGTH / 2 &&
        Math.abs(y * pit.c - x * pit.s) < 1.17
      )
        return pit.z - 1;
    }
    return height(p);
  };
}

export function pitHit(network: Network, p: Point) {
  return (
    slagPitSites(network).find((pit) => {
      const center = project(point(pit.x, pit.y, pit.z + RAIL_LEVEL - 0.12));
      const dx = p.x - center.x,
        dy = p.y - center.y;
      const x = dx * Math.cos(pit.angle) + dy * Math.sin(pit.angle);
      const y = dy * Math.cos(pit.angle) - dx * Math.sin(pit.angle);
      return Math.abs(x) <= PIT_LENGTH / 2 && Math.abs(y) <= 2.05;
    }) ?? null
  );
}
