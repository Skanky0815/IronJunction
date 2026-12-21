import { networkLevel, type LevelData } from '../levels/catalog';
import type { GameState, IndustryId, Network, Point } from '../shared/types';
import { coalCraneSites } from '../simulation/coal-sites';
import { siteIndustry } from '../simulation/industries';
import { loadingZone } from '../simulation/loading-zones';
import {
  heightAt,
  groundLevel,
  insideOutline,
} from '../simulation/track-height';
import { offsetSample } from '../simulation/geometry';
import { loadingLayout } from './loading-layout';
import { quarryAt, quarryPlants } from './quarry-placement';
import { liftPoint } from './track-projection';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import { viewAngle, viewElevation } from './modular/assembly';

type Area = NonNullable<LevelData['camera']['areas']>[number];
type Anchor = Point & { z: number };
const project = (p: Anchor) => liftPoint(p, p.z);

function areaCenter(n: Network, a: Area) {
  const center = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  return liftPoint(center, groundLevel(n, center));
}

function containsArea(n: Network, a: Area, p: Point) {
  const center = areaCenter(n, a),
    pad = a.padding ?? 0;
  return (
    Math.abs(p.x - center.x) <= a.w / 2 + pad &&
    Math.abs(p.y - center.y) <= a.h / 2 + pad
  );
}

function trackAnchor(n: Network, id: string, d: number, side = 0): Anchor {
  const g = n.edges[id].geometry;
  const { x, y } = offsetSample(g, d, side);
  return { x, y, z: heightAt(g, d) };
}

const sections = memoByNetwork((n: Network) => {
  const level = networkLevel(n);
  if (!level) return [];
  return loadingLayout(n).flatMap(({ site }) => {
    const owner = siteIndustry(site, n);
    if (!owner || owner.external) return [];
    const hit = level.map.loadingHits?.find((h) => h.id === owner.id);
    const { low, high, side } = loadingZone(n, site);
    if (high <= low) return [];
    const offset = hit ? ((hit.inner + hit.outer) * side) / 2 : 0;
    const center = trackAnchor(n, site, (low + high) / 2, offset);
    const count = Math.ceil((high - low) / 2);
    const line = (width: number) =>
      Array.from({ length: count + 1 }, (_, i) =>
        trackAnchor(n, site, low + ((high - low) * i) / count, width * side),
      );
    const outline =
      hit && side ? [...line(hit.inner), ...line(hit.outer).reverse()] : [];
    return [{ id: owner.id, site, center, outline }];
  });
});

function projectStrip(outline: Anchor[]) {
  const points = outline.map(project);
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys);
  return (p: Point) =>
    p.x >= left &&
    p.x <= right &&
    p.y >= top &&
    p.y <= bottom &&
    insideOutline(points, p);
}

const stripHits = memoByNetwork((n: Network) => {
  const strips = sections(n).filter((s) => s.outline.length);
  let angle = NaN,
    elevation = NaN;
  let hits: { id: IndustryId; contains: (p: Point) => boolean }[] = [];
  return () => {
    if (angle !== viewAngle() || elevation !== viewElevation()) {
      angle = viewAngle();
      elevation = viewElevation();
      hits = strips.map((s) => ({
        id: s.id,
        contains: projectStrip(s.outline),
      }));
    }
    return hits;
  };
});

export function industryAt(s: GameState, p: Point) {
  const n = s.network;
  const active = (id: IndustryId) =>
    s.economy.industries.some((i) => i.id === id);
  const quarry = quarryAt(n, p)?.industry;
  if (quarry && active(quarry.id)) return quarry.id;
  const level = networkLevel(n);
  if (!level) return;
  const area = level.camera.areas?.find(
    (a) => active(a.id) && containsArea(n, a, p),
  );
  return (
    area?.id ?? stripHits(n)().find((h) => active(h.id) && h.contains(p))?.id
  );
}

function localTarget(
  n: Network,
  level: LevelData,
  site: LevelData['sites'][number],
): Point | null {
  const id = site.id;
  const cranes = coalCraneSites(n).filter((c) => c.store === id);
  const crane = cranes.length === 1 ? cranes[0] : cranes.find((c) => c.focus);
  if (crane) return project(trackAnchor(n, crane.edgeId, crane.distance));
  const plant = quarryPlants(n).find((q) => q.industry.id === id);
  if (plant) return project(plant);
  const area = level.camera.areas?.find((a) => a.id === id);
  if (area) return areaCenter(n, area);
  const candidates = sections(n).filter((s) => s.id === id);
  const section =
    candidates.find((s) => s.site === site.siding) ?? candidates[0];
  return section ? project(section.center) : null;
}

export function industryView(n: Network, id: IndustryId) {
  const level = networkLevel(n);
  const site = level?.sites.find((s) => s.id === id && !s.external);
  if (!level || !site) return null;
  const target = level.station.navigation?.jumps?.find((j) => j.id === id);
  const point =
    target?.edgeId && n.edges[target.edgeId]
      ? project(trackAnchor(n, target.edgeId, target.distance ?? 0))
      : localTarget(n, level, site);
  return point && { point, scale: target?.scale ?? 6, center: true };
}

export function industryFocusPoint(n: Network, id: IndustryId): Point | null {
  return industryView(n, id)?.point ?? null;
}
