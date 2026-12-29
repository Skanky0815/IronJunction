import { settlementHouses } from '../../rendering/settlement-layout';
import { pastureKind } from '../../levels/scenery';
import {
  isBoardingSegment,
  stationPlatform,
} from '../../rendering/platform-station';
import { CHURCH } from '../../rendering/village-church';
import { scenePlan, sceneryEnabled } from '../../rendering/scene-mode';
import { quayWorld } from '../../levels/quay';
import type { TownHousing, Decoration } from '../../levels/scenery';
import { networkMemo } from '../../rendering/tracks/track3d/track3d-network-memo';
import type { Network, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';

export type Habitats = {
  wood: Point[];
  field: Point[];
  village: Point[];
  station: Point[];
  town: Point[];
  harbour: Point[];
  steamer: Point[];
  towers: Point[];
  cows: Point[];
  sheep: Point[];
  ponds: Point[];
  gardens: Point[];
  smithies: Point[];
  schools: Point[];
};

function fields(sites: Point[], polygons: number[][]) {
  for (const poly of polygons) {
    if (poly.length < 6) continue;
    let x = 0,
      y = 0;
    for (let i = 0; i < poly.length; i += 2) {
      x += poly[i];
      y += poly[i + 1];
      sites.push({ x: poly[i], y: poly[i + 1] });
    }
    sites.push({ x: (2 * x) / poly.length, y: (2 * y) / poly.length });
  }
}

function building(sites: Habitats, p: Point, angle: number, variant: string) {
  if (variant === 'pond') sites.ponds.push(p);
  if (variant === 'garden') sites.gardens.push(p);
  if (variant === 'smithy') sites.smithies.push(p);
  if (variant === 'school')
    sites.schools.push({
      x: p.x + 13 * Math.sin(angle),
      y: p.y - 13 * Math.cos(angle),
    });
  if (variant !== 'church' && variant !== 'churchyard') return;
  const x = (CHURCH.tower.x0 + CHURCH.tower.x1) / 2;
  sites.towers.push({
    x: p.x + x * Math.cos(angle),
    y: p.y + x * Math.sin(angle),
  });
}

function landscape(n: Network, sites: Habitats) {
  const plan = scenePlan(n);
  if (!plan) return;
  if (plan.settlement) {
    for (const item of [
      ...plan.settlement.furniture,
      ...settlementHouses(plan.settlement),
    ])
      building(sites, item, item.angle, item.variant);
  }
  sites.wood.push(...(plan.forestBelts ?? []));
  sites.village.push(...(plan.settlement?.workers ?? []));
  fields(sites.field, plan.farmland?.fields ?? []);
  fields(sites.field, plan.fields ?? []);
  if (plan.woods) {
    for (const x of plan.woods.orchardX)
      for (const y of plan.woods.orchardY) sites.gardens.push({ x, y });
    const g = n.edges[plan.woods.track]?.geometry;
    if (g)
      for (let d = 0; d < Math.min(g.length, plan.woods.length); d += 45)
        sites.wood.push(sample(g, d));
  }
  if (plan.settlement?.urban) town(sites, plan.settlement.urban);
  decorations(sites, plan.layout?.(n) ?? []);
}

function town(sites: Habitats, housing: TownHousing) {
  sites.town.push(...(housing.frontages?.rows ?? []));
  for (const [x, y] of housing.buildings ?? []) sites.town.push({ x, y });
  for (const { x, y, count, dx, dy } of housing.rows ?? []) {
    for (let i = 0; i < count; i++)
      sites.town.push({ x: x + i * dx, y: y + i * (dy ?? 0) });
  }
  for (const { left, top, width, height } of housing.blocks ?? [])
    sites.town.push({ x: left + width / 2, y: top + height / 2 });
}

function decorations(sites: Habitats, items: Decoration[]) {
  for (const item of items) {
    if (item.kind === 'townHouses') town(sites, item.housing);
    if (item.kind === 'courts') sites.town.push(...item.fronts);
    if (item.kind === 'model' && item.variant === 'steamer')
      sites.steamer.push(item.p);
    if (item.kind === 'woodlots')
      for (const [x, y] of item.woods) sites.wood.push({ x, y });
    if (item.kind === 'grove')
      for (const tree of item.trees) sites.wood.push(tree.p);
    if (item.kind === 'farms')
      for (const [x, y] of item.farms) sites.village.push({ x, y });
    if (item.kind === 'house') {
      sites.village.push(item.p);
      building(sites, item.p, item.angle, item.variant);
    }
    if (item.kind === 'meadow') sites.field.push(...item.area.spots);
    if (item.kind === 'allotments') sites.gardens.push(...item.rows);
    if (item.kind === 'gardenLane') sites.gardens.push(...item.lane.trees);
    if (item.kind === 'pastures') pastures(sites, item.paddocks);
  }
}

function pastures(sites: Habitats, paddocks: number[][]) {
  paddocks.forEach(([x, y, w, d], i) => {
    sites.field.push({ x, y });
    const center = { x: x + w / 2, y: y + d / 2 };
    const kind = pastureKind(i);
    if (kind === 'pasture-sheep') sites.sheep.push(center);
    if (kind === 'pasture-cow') sites.cows.push(center);
  });
}

const sitesOf = networkMemo((n: Network) => {
  const station = stationPlatform(n)
    .filter(isBoardingSegment)
    .map((p) => p.origin);
  const sites: Habitats = {
    wood: [],
    field: [],
    village: [],
    station,
    town: [],
    harbour: [],
    steamer: [],
    towers: [],
    cows: [],
    sheep: [],
    ponds: [],
    gardens: [],
    smithies: [],
    schools: [],
  };
  if (n.quay)
    for (let x = 0; x <= n.quay.length; x += 20)
      sites.harbour.push(quayWorld(n.quay, { x, y: 0 }));
  landscape(n, sites);
  return sites;
});

export function natureSites(n: Network) {
  return sceneryEnabled() && n.stations?.length ? sitesOf(n) : null;
}

export function nearest(at: Point, sites: Point[], radius: number) {
  let distance = radius * radius;
  let point: Point | undefined;
  for (const site of sites) {
    const square = (at.x - site.x) ** 2 + (at.y - site.y) ** 2;
    if (square >= distance) continue;
    distance = square;
    point = site;
  }
  const t = 1 - Math.sqrt(distance) / radius;
  return { point, weight: t * t * (3 - 2 * t) };
}
