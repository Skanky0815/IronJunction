import { networkLevel } from '../levels/catalog';
import type { RampObject } from '../levels/objects';
import type { StockDisplay } from '../levels/stock-displays';
import type { GameState, LoadingSite, Network } from '../shared/types';
import { sample } from '../simulation/geometry';
import { heightAt } from '../simulation/track-height';
import { loadingSection } from '../simulation/loading-siding';
import { hasLoadingSite, loadingZone } from '../simulation/loading-zones';
import { rampHeight } from './loading-layout';
import { levelObjects } from './object-placement';
import { bunkerParts } from './coal-bunker-model';
import { placedStationPerson } from './station-people-model';
import { createGpuModel } from './gpu/gpu-model';
import { gpuLift } from './gpu/gpu-routing';
import { assemblyFaces } from './modular/mesh';
import { shownShare, STOCK_STEPS } from './stock-levels';
import {
  placeAssembly,
  point,
  transform,
  type Part,
  type PlacedPart,
} from './modular/assembly';
import {
  freeRampShapes,
  freeRampStock,
  rampEndWall,
} from './village-goods-ramp';
import type { WorldContext } from './world-view-types';
import { freeRamp } from './village-goods-shed';
import { logs } from './sawmill-yard';
import { box } from './platform-primitives';
import { BED_TOP } from './track-style';

function frame(
  n: Network,
  track: LoadingSite,
  offset: number,
  oppositeEnd = false,
  inset = 0,
) {
  if (!hasLoadingSite(n, track)) return;
  const { low, high, side } = loadingZone(n, track);
  if (high <= low) return;
  const geometry = n.edges[track].geometry;
  const reverse = side >= 0;
  const d = reverse === oppositeEnd ? low + inset : high - inset;
  const p = sample(geometry, d);
  const angle = p.angle + (reverse ? Math.PI : 0);
  const position = transform(
    point(0, -offset),
    point(p.x, p.y, heightAt(geometry, d)),
    angle,
  );
  return { position, angle, length: high - low };
}

const BAY_PITCH = 7.8;

function coalBays(n: Network, bunker: RampObject['bunker']) {
  if (!bunker) return [];
  const { track, offset, inset, bays = 1 } = bunker;
  return Array.from({ length: bays }, (_, i) =>
    frame(n, track, offset, true, inset + i * BAY_PITCH),
  ).filter((bay) => !!bay);
}

export function rampPlacement(n: Network, obj: RampObject) {
  const ramp = loadingSection(obj.track, n)?.ramp;
  if (!ramp) return;
  const model = freeRamp();
  const base = frame(n, obj.track, ramp.offset + model.front);
  if (!base) return;
  const span = {
    ...model,
    x0: 0,
    length: base.length,
    height: rampHeight(ramp),
    slope: obj.slope,
  };
  const { timber, bunker } = obj;
  const yard = timber && frame(n, timber.track, timber.offset);
  return {
    ...base,
    span,
    yard: yard && timber && { ...yard, ...timber },
    coal: coalBays(n, bunker),
  };
}
type Layout = NonNullable<ReturnType<typeof rampPlacement>>;
type Frame = Pick<Layout, 'position' | 'angle'>;
function place(parts: PlacedPart[], site: Frame) {
  return parts.map((p) => ({
    ...p,
    position: transform(p.position, site.position, site.angle),
    angle: p.angle + site.angle,
  }));
}
function part(id: string, shapes: Part['shapes'], position = point()) {
  return { id, shapes, position, angle: 0, origin: point() };
}

function mount(ctx: WorldContext, site: Frame, parts: PlacedPart[]) {
  const {
    position: { x, y, z },
    angle,
  } = site;
  const root = gpuLift(z, () => {
    const model = createGpuModel({
      ...ctx.artwork.coal,
      ...ctx.artwork.platform,
    });
    model.setFaces(assemblyFaces(parts));
    model.place(x, y, angle);
    return model.root;
  });
  root.position.set(x, y);
  ctx.layers.world.addChild(root);
}

function drawSite(ctx: WorldContext, obj: RampObject) {
  const site = rampPlacement(ctx.network, obj);
  if (!site) return;
  const display = networkLevel(ctx.network)?.stockDisplays.find(
    (d) => d.model === 'ramp' && d.id === obj.id,
  );
  if (display?.building) ctx.element.dataset[display.building] = 'complete';
  const { span, yard } = site;
  mount(ctx, site, [
    ...placedStationPerson(
      'countrywoman',
      point(
        span.slope === 'start' ? span.length - 0.65 : 0.65,
        4.35,
        span.height,
      ),
      1.1,
      false,
      'slate',
    ),
    part('ramp', [...freeRampShapes(span), ...rampEndWall(span)]),
  ]);
  if (yard) mount(ctx, yard, yardParts(yard));
}

function yardParts(yard: NonNullable<Layout['yard']>) {
  return [
    ...placedStationPerson(
      'worker',
      point(0.7, -4.4, BED_TOP),
      0.9,
      false,
      'olive',
    ),
    part('yard', [
      box(
        0,
        -yard.depth,
        0,
        yard.length,
        yard.depth,
        BED_TOP,
        0xb5a185,
        'trackSand',
      ),
    ]),
  ];
}

export function drawRamp(ctx: WorldContext, obj?: RampObject) {
  if (obj) return drawSite(ctx, obj);
  for (const item of levelObjects(ctx.network))
    if (item.kind === 'ramp') drawSite(ctx, item);
}

function coalBay(site: Frame, level: number) {
  const parts = bunkerParts((1.05 * level) / STOCK_STEPS).filter(
    (p) => p.id === 'bansen' || p.id === 'coal-stock',
  );
  return place(placeAssembly({ id: 'coal', parts }, {}), {
    ...site,
    position: transform(point(0, 0, BED_TOP - 0.012), site.position, 0),
  });
}

export function rampStockParts(
  s: GameState,
  display: Extract<StockDisplay, { model: 'ramp' }>,
  steps: number[],
) {
  const obj = levelObjects(s.network).find(
    (o): o is RampObject => o.kind === 'ramp' && o.id === display.id,
  );
  const site = obj && rampPlacement(s.network, obj);
  if (!site) return [];
  const {
    logs: wood = 0,
    freight = 0,
    potatoes = 0,
    grain = 0,
    coal = 0,
    bricks = 0,
  } = Object.fromEntries(
    display.sources.map(({ slot }, i) => [slot, steps[i]]),
  );
  const { yard, span } = site;
  const shapes = freeRampStock(span, { freight, potatoes, grain, bricks });
  return [
    ...timberStock(yard, wood),
    ...place([part('ramp-stock', shapes)], site),
    ...site.coal.flatMap((bay) => coalBay(bay, coal)),
  ];
}

function timberStock(yard: Layout['yard'], wood: number) {
  if (!yard) return [];
  const piles = shownShare([...yard.piles], wood).map(
    ({ x, y, rows, halfLength }, i) =>
      part('logs-' + i, logs(rows, halfLength), point(x, -y, BED_TOP)),
  );
  return place(piles, yard);
}
