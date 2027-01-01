import { grainRun } from './sack-run';
import { farmSort } from './harbour-life';
import { loadingLevel } from '../simulation/loading-siding';
import { loadingZone, hasLoadingSite } from '../simulation/loading-zones';
import { sample } from '../simulation/geometry';
import { heightAt } from '../simulation/track-height';
import { shedCart, rampCart } from './parcel-stacking';
import { networkLevel } from '../levels/catalog';
import type { RampObject } from '../levels/objects';
import type { Commodity, Network } from '../shared/types';
import { rampPlacement } from './loading-ramp';
import { point, transform, type Vec3 } from './modular/assembly';
import {
  levelObjects,
  objectSite,
  type BuildingSite,
} from './object-placement';
import { bricks, street } from './ramp-life';
import { mail, shed } from './shed-life';
import type { Workplace } from './work-life';

type Duty = Pick<
  Workplace,
  'key' | 'center' | 'radius' | 'period' | 'moving' | 'idle'
>;
function activity(
  n: Network,
  site: string,
  anchor: BuildingSite,
  cycle: Duty,
  goods: Commodity,
  side: 'inputs' | 'outputs' = 'inputs',
): Workplace[] {
  const industry = networkLevel(n)?.sites.find((i) => i.id === site);
  if (!industry) return [];
  const recipe = industry.recipes.findIndex((r) =>
    r[side].some((i) => i.commodity === goods),
  );
  if (recipe < 0) return [];
  const capacity =
    industry.stores.find((s) => s.commodity === goods)?.capacity ?? 0;
  const bulk = goods === 'Kohle' ? goods : undefined;
  const focus = transform(cycle.center, anchor, anchor.angle);
  return [
    {
      ...cycle,
      anchor,
      site,
      recipe,
      focus,
      capacity: bulk ? capacity : 0,
      bulk,
    },
  ];
}
function coalAnchor(bay: { position: Vec3; angle: number }) {
  const angle = bay.angle + Math.PI;
  const center = transform(point(-5, -8.7, -0.02), bay.position, bay.angle);
  const at = transform(
    point(-street.center.x, -street.center.y),
    center,
    angle,
  );
  return { ...at, angle };
}
function produceWork(
  n: Network,
  site: string,
  slot: string,
  layout: NonNullable<ReturnType<typeof rampPlacement>>,
) {
  const { span, position, angle } = layout;
  const grain = slot === 'grain';
  const at = transform(
    point(grain ? 9 : 5.7, grain ? 4.94 : 5.13, span.height),
    position,
    angle,
  );
  return activity(
    n,
    site,
    { ...at, angle },
    grain ? grainRun : farmSort,
    grain ? 'Getreidesäcke' : 'Kartoffeln',
    'outputs',
  );
}
function rampWork(n: Network, obj: RampObject) {
  const layout = rampPlacement(n, obj);
  if (!layout) return [];
  const { span, position, angle, coal } = layout;
  const result: Workplace[] = [];
  const display = networkLevel(n)?.stockDisplays.find(
    (d) => d.model === 'ramp' && d.id === obj.id,
  );
  if (display?.model !== 'ramp') return [];
  for (const source of display.sources) {
    if (source.slot === 'grain' || source.slot === 'potatoes')
      result.push(...produceWork(n, source.site, source.slot, layout));
    if (source.slot === 'bricks') {
      const x = span.slope === 'start' ? span.length - 4 : 4;
      const at = transform(point(x, 4.52, span.height), position, angle);
      result.push(
        ...activity(n, source.site, { ...at, angle }, bricks, 'Ziegel'),
      );
    }
    if (source.slot === 'coal' && coal.length) {
      const anchor = coalAnchor(coal[0]);
      result.push(...activity(n, source.site, anchor, street, 'Kohle'));
    }
  }
  return result;
}
export function dispatchSites(n: Network) {
  const places: Workplace[] = freightRamp(n);
  for (const obj of levelObjects(n)) {
    if (obj.kind === 'ramp') places.push(...rampWork(n, obj));
    if (obj.kind !== 'goodsShed') continue;
    const site = objectSite(n, 'goodsShed', obj.building);
    if (!site) continue;
    const display = networkLevel(n)?.stockDisplays.find(
      (d) => d.model === 'shed' && d.building === obj.building,
    );
    if (display?.model !== 'shed') continue;
    const id = display.sources[0].site;
    const yard = {
      ...transform(point(-6, -3.85, 0.038), site, site.angle),
      angle: site.angle + Math.PI,
    };
    places.push(...activity(n, id, yard, shedCart, 'Stückgut'));
    places.push(
      ...activity(n, id, site, shed, 'Stückgut'),
      ...activity(n, id, site, mail, 'Post'),
    );
  }
  return places;
}

function freightRamp(n: Network): Workplace[] {
  const site = loadingLevel(n)?.sites.find((s) => s.id === 'rampe');
  const edge = site?.siding;
  if (!edge || !site || !hasLoadingSite(n, edge)) return [];
  const { low, high, side } = loadingZone(n, edge);
  const mid = (low + high) / 2;
  const geometry = n.edges[edge].geometry;
  const p = sample(geometry, mid);
  const angle = p.angle + (side < 0 ? Math.PI : 0);
  const track = point(p.x, p.y, heightAt(geometry, mid));
  const anchor = { ...transform(point(4, 5.6, 0.038), track, angle), angle };
  const focus = transform(rampCart.center, anchor, angle);
  return [
    {
      ...rampCart,
      anchor,
      focus,
      site: site.id,
      recipe: -1,
      capacity: 0,
      loadingEdge: edge,
    },
  ];
}
