import { VegetationSpace } from './vegetation-space';
import type { VegetationBox } from './vegetation-space';
import type { VegetationKind } from './vegetation-model';

export type VegetationSite = {
  kind: VegetationKind;
  x: number;
  y: number;
  scale: number;
  pose: number;
  bounds: VegetationBox;
  woodland?: boolean;
  modelled?: boolean;
};
const TREES: VegetationKind[] = [
  'oak',
  'oak-autumn',
  'maple',
  'beech',
  'birch',
  'spruce',
];
const SHRUBS: VegetationKind[] = ['hazel', 'bramble', 'sapling'];
export function vegetationArea(bounds: {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}) {
  return {
    left: bounds.minX,
    right: bounds.maxX,
    top: Math.min(bounds.minY, -550),
    bottom: Math.max(bounds.maxY, 1300),
  };
}
function noise(seed: number) {
  let state = (seed ^ 0x57414c44) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function vegetationFootprint(
  kind: VegetationKind,
  x: number,
  y: number,
  scale: number,
): VegetationBox {
  const width = kind === 'forest' ? 17 : SHRUBS.includes(kind) ? 2 : 5;
  const top = kind === 'forest' ? 21 : SHRUBS.includes(kind) ? 4 : 12;
  const bottom = kind === 'forest' ? 12 : SHRUBS.includes(kind) ? 2 : 5;
  return {
    left: x - width * scale,
    right: x + width * scale,
    top: y - top * scale,
    bottom: y + bottom * scale,
  };
}
export function planVegetation(
  seed: number,
  area: VegetationBox,
  exclusions: VegetationSpace,
): VegetationSite[] {
  const random = noise(seed),
    sites: VegetationSite[] = [],
    occupied = new VegetationSpace();
  fillForest(area, exclusions, occupied, sites, random);
  for (let y = area.top + 12; y < area.bottom - 8; y += 11)
    for (let x = area.left + 8; x < area.right - 8; x += 11) {
      const choice = random();
      if (choice > 0.62) continue;
      const kinds = choice < 0.3 ? SHRUBS : TREES;
      const kind = kinds[Math.floor(random() * kinds.length)];
      const site = makeSite(
        kind,
        x + random() * 7 - 3.5,
        y + random() * 7 - 3.5,
        random,
      );
      if (allowed(site.bounds, area, exclusions)) {
        site.woodland = occupied.blocked(site.bounds);
        sites.push(site);
      }
    }
  return sites;
}
function makeSite(
  kind: VegetationKind,
  x: number,
  y: number,
  random: () => number,
): VegetationSite {
  const scale = 0.83 + random() * 0.3;
  return {
    kind,
    x,
    y,
    scale,
    pose: Math.floor(random() * (kind === 'forest' ? 8 : 4)),
    bounds: vegetationFootprint(kind, x, y, scale),
  };
}
function fillForest(
  area: VegetationBox,
  exclusions: VegetationSpace,
  occupied: VegetationSpace,
  sites: VegetationSite[],
  random: () => number,
) {
  let row = 0;
  for (let y = area.top + 20; y < area.bottom - 12; y += 14) {
    for (let x = area.left + 18 + (row % 2) * 9; x < area.right - 18; x += 20) {
      if (random() > 0.98) continue;
      const site = makeSite(
        'forest',
        x + random() * 11 - 5.5,
        y + random() * 11 - 5.5,
        random,
      );
      if (!allowed(site.bounds, area, exclusions)) continue;
      sites.push(site);
      occupied.add(site.bounds);
    }
    row++;
  }
}
function allowed(
  box: VegetationBox,
  area: VegetationBox,
  exclusions: VegetationSpace,
) {
  return (
    box.left >= area.left &&
    box.right <= area.right &&
    box.top >= area.top &&
    box.bottom <= area.bottom &&
    !exclusions.blocked(box)
  );
}
