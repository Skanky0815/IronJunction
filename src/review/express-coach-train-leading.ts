import type { Container } from '../rendering/scene';
import type { TrackGeometry } from '../shared/types';
import type { WorldContext } from '../rendering/world-view-types';
import { sample } from '../simulation/geometry';
import { createT11 } from '../rendering/t11-drawing';
import { T11 } from '../rendering/t11-spec';
import { createPw3 } from '../rendering/pw3-drawing';
import { PW3 } from '../rendering/pw3-spec';
import { gpuLift } from '../rendering/gpu/gpu-routing';
import { turnObject } from '../rendering/gpu/gpu-turn';
import { RAIL_LEVEL } from '../rendering/track-style';
import { addExpressTrainLights } from './express-coach-train-details';
export function addExpressLeadingVehicles(
  layer: Container,
  ctx: WorldContext,
  geometry: TrackGeometry,
  head: number,
) {
  const engine = gpuLift(RAIL_LEVEL, () => {
    const object = createT11(ctx.artwork.platform);
    addExpressTrainLights(object);
    return object;
  });
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const luggage = gpuLift(RAIL_LEVEL, () => createPw3(materials));
  for (const [object, distance, yaw] of [
    [engine, head - T11.length / 2, 0],
    [luggage, head - T11.length - PW3.length / 2, Math.PI],
  ] as const) {
    const p = sample(geometry, distance);
    turnObject(object, p.angle + yaw);
    object.position.set(p.x, p.y);
    layer.addChild(object);
  }
}
