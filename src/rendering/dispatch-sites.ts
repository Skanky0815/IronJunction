import { coalDealer } from './coal-dealer-life';
import { skids, crosscut, logDispatch } from './timber-yard-life';
import { BED_TOP } from './track-style';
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
function sawyers(
  n: Network,
  site: string,
  yard: NonNullable<ReturnType<typeof rampPlacement>>['yard'],
) {
  if (!yard) return [];
  const { position, angle } = yard;
  return [crosscut, skids].flatMap((job, i) => {
    const at = transform(
      point(yard.length * (i ? 0.69 : 0.29), -2.14, BED_TOP),
      position,
      angle,
    );
    return activity(n, site, { ...at, angle }, job, 'Rundholz', 'outputs');
  });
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
    if (source.slot === 'logs')
      result.push(...sawyers(n, source.site, layout.yard));
    if (source.slot === 'grain' || source.slot === 'potatoes')
      result.push(...produceWork(n, source.site, source.slot, layout));
    if (source.slot === 'bricks') {
      const x = span.slope === 'start' ? span.length - 8 : 3;
      const at = transform(point(x, 4.52, span.height), position, angle);
      result.push(
        ...activity(n, source.site, { ...at, angle }, bricks, 'Ziegel'),
      );
    }
    if (source.slot === 'coal' && coal.length) {
      const anchor = coalAnchor(coal[0]);
      const job = obj.timber ? { ...street, key: 'kohlenhof' } : street;
      result.push(...activity(n, source.site, anchor, job, 'Kohle'));
    }
  }
  return result;
}
function orderSites(n: Network) {
  return (loadingLevel(n)?.sites ?? []).flatMap((site) =>
    orderWork(
      n,
      site.id,
      site.siding,
      site.stores.find((s) => s.commodity === 'Kohle')?.capacity ?? 0,
    ),
  );
}
export function dispatchSites(n: Network) {
  const places = orderSites(n);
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
    places.push(
      ...activity(n, id, yard, shedCart, 'Stückgut'),
      ...activity(n, id, site, shed, 'Stückgut'),
      ...activity(n, id, site, mail, 'Post'),
    );
  }
  return places;
}

function task(
  id: string,
): { job: Duty; goods: Commodity; offset: Vec3 } | undefined {
  if (id === 'rampe')
    return { job: rampCart, goods: 'Stückgut', offset: point(4, 5.6, 0.038) };
  if (id === 'kohle')
    return {
      job: coalDealer,
      goods: 'Kohle',
      offset: point(2 - coalDealer.center.x, 9 - coalDealer.center.y, 0),
    };
  if (id === 'holzplatz')
    return {
      job: logDispatch,
      goods: 'Rundholz',
      offset: point(0, 8.5, 0.018),
    };
}
function orderWork(
  n: Network,
  site: string,
  edge: string | null | undefined,
  capacity: number,
): Workplace[] {
  const config = task(site);
  if (!config || !edge || !n.edges[edge] || !hasLoadingSite(n, edge)) return [];
  const { job, goods, offset } = config;
  const { low, high, side } = loadingZone(n, edge);
  const mid = (low + high) / 2;
  const { geometry } = n.edges[edge];
  const { x, y, angle: heading } = sample(geometry, mid);
  const angle = heading + (side < 0 ? Math.PI : 0);
  const track = point(x, y, heightAt(geometry, mid));
  const anchor = { ...transform(offset, track, angle), angle };
  return [
    {
      ...job,
      anchor,
      focus: transform(job.center, anchor, angle),
      site,
      recipe: -1,
      capacity,
      bulk: goods === 'Kohle' ? 'Kohle' : undefined,
      loadingEdge: edge,
      loadingGoods: goods,
    },
  ];
}
