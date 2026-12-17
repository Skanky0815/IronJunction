import { bunkerParts } from './coal-bunker-model';
import { placedStationPerson } from './station-people-model';
import { drawVillage } from './kleinwalde-village';
import { drawWoods } from './kleinwalde-woods';
import { drawCutting } from './kleinwalde-cutting';
import { sceneryEnabled } from './scene-mode';
import { createGpuStation } from './gpu/gpu-station';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import { shownShare, storeLevel, STOCK_STEPS } from './stock-levels';
import type { GameState } from '../shared/types';
import { placeAssembly, point, transform, type Part } from './modular/assembly';
import {
  freeRampShapes,
  kleinwaldeRampStock,
  type RampLevels,
} from './village-goods-ramp';
import type { WorldContext } from './world-view-types';
import { freeRamp } from './village-goods-shed';
import { logs } from './sawmill-yard';
import { box } from './platform-primitives';
import { BED_TOP, RAIL_LEVEL } from './track-style';
import { KLEINWALDE_TIMBER_ZONE_LENGTH } from '../simulation/loading-zones';

export function drawKleinwalde(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const station = createGpuStation('small', materials, {}, 'KLEINWALDE');
  station.place(270, -13, 0);
  station.root.position.set(270, -13);
  ctx.layers.world.addChild(station.root);
  drawRamp(ctx);
  if (!sceneryEnabled()) return;
  drawCutting(ctx);
  drawVillage(ctx);
  drawWoods(ctx);
}

function rampSpan() {
  return { ...freeRamp(), x0: 0, height: RAIL_LEVEL + 1.1 };
}

function drawRamp(ctx: WorldContext) {
  ctx.element.dataset.kleinwaldeBuilding = 'complete';
  const ramp = createGpuModel({ ...ctx.artwork.coal, ...ctx.artwork.platform });
  const span = rampSpan();
  const y = ctx.network.nodes.ramp.point.y + 1.8 + span.front;
  const shapes = freeRampShapes(span);
  ramp.setFaces(
    assemblyFaces([
      ...placedStationPerson(
        'countrywoman',
        point(0.65, 4.35, span.height),
        1.1,
        false,
        'slate',
      ),
      ...placedStationPerson(
        'worker',
        point(50.7, 1.3, BED_TOP),
        0.9,
        false,
        'olive',
      ),
      timberYard(span.front)[0],
      { id: 'ramp', origin: point(), position: point(), angle: 0, shapes },
    ]),
  );
  ramp.place(350, y, Math.PI);
  ramp.root.position.set(350, y);
  ctx.layers.world.addChild(ramp.root);
}

function timberGround() {
  return box(
    0,
    -6,
    0,
    KLEINWALDE_TIMBER_ZONE_LENGTH,
    6,
    BED_TOP,
    0xb5a185,
    'trackSand',
  );
}

function timberYard(front: number) {
  const part = (
    id: string,
    x: number,
    y: number,
    z: number,
    shapes: Part['shapes'],
  ) => ({
    id,
    origin: point(),
    position: point(x, front - y, z),
    angle: 0,
    shapes,
  });
  return [
    part('yard', 50, 0.3, 0, [timberGround()]),
    part('logs-long', 55, 2, BED_TOP, logs(3, 4)),
    part('logs-short', 61.5, 2, BED_TOP, logs(2, 1.8)),
    part('logs-back', 57, 4.7, BED_TOP, logs(2, 3)),
    part('logs-end', 62.5, 4.7, BED_TOP, logs(2, 2)),
  ];
}

export function kleinwaldeStock(s: GameState) {
  const coal = storeLevel(s, 'kwCoal', 'Kohle');
  const logsLevel = storeLevel(s, 'kwLogs', 'Rundholz');
  const levels = {
    freight: storeLevel(s, 'kwRamp', 'Stückgut'),
    potatoes: storeLevel(s, 'kwRamp', 'Kartoffeln'),
    grain: storeLevel(s, 'kwRamp', 'Getreidesäcke'),
  };
  return {
    id: 'kleinwalde',
    building: 'kleinwaldeBuilding',
    key: [logsLevel, levels.freight, levels.potatoes, levels.grain, coal].join(
      '/',
    ),
    parts: () => [...stockParts(s, logsLevel, levels), ...coalBay(coal)],
  };
}

function stockParts(s: GameState, logsLevel: number, levels: RampLevels) {
  const span = rampSpan(),
    origin = point(350, s.network.nodes.ramp.point.y + 1.8 + span.front);
  const timber = shownShare(timberYard(span.front).slice(1), logsLevel).map(
    (p) => ({
      ...p,
      position: transform(p.position, origin, Math.PI),
      angle: Math.PI,
    }),
  );
  const shapes = kleinwaldeRampStock(span, levels);
  return [
    ...timber,
    {
      id: 'ramp-stock',
      position: origin,
      origin: point(),
      angle: Math.PI,
      shapes,
    },
  ];
}

function coalBay(level: number) {
  const parts = bunkerParts((1.05 * level) / STOCK_STEPS).filter(
    (p) => p.id === 'bansen' || p.id === 'coal-stock',
  );
  return placeAssembly({ id: 'kw-coal', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(303, 17.4, BED_TOP - 0.012), Math.PI),
    angle: p.angle + Math.PI,
  }));
}
