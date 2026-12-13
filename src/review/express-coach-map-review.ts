import { addExpressLeadingVehicles } from './express-coach-train-leading';
import { PW3 } from '../rendering/pw3-spec';
import { Container } from '../rendering/scene';
import type { WorldContext } from '../rendering/world-view-types';
import type { MaterialPalette } from '../rendering/coal-materials';
import { createExpressCoach } from '../rendering/express-coach-drawing';
import { connectedExpressGangways } from '../rendering/express-coach-gangway';
import {
  expressReviewPoses,
  EXPRESS_REVIEW_COACHES,
} from './express-coach-train-poses';
import { addExpressTrainTail } from './express-coach-train-details';
import { gpuLift } from '../rendering/gpu/gpu-routing';
import { RAIL_LEVEL } from '../rendering/track-style';
import { turnObject } from '../rendering/gpu/gpu-turn';
import { T11 } from '../rendering/t11-spec';
export function mountExpressCoachReview(ctx: WorldContext) {
  if (!ctx.app.canvas.isConnected) return;
  const curved =
    new URLSearchParams(location.search).get('aufstellung') === 'express-kurve';
  const layer = new Container({ label: 'express-coach-visual-review' });
  ctx.layers.world.addChild(layer);
  const geometry = ctx.network.edges.g0.geometry,
    head = curved ? 110 : 280;
  const poses = expressReviewPoses(geometry, head, T11.length + PW3.length);
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  addExpressLeadingVehicles(layer, ctx, geometry, head);
  const pairs = addCoaches(layer, materials, poses, curved);
  ctx.element.dataset.expressCoachReview = curved
    ? 'curve-train'
    : 'station-open-doors';
  ctx.element.dataset.expressGangwayPairs = String(pairs);
  ctx.app.render();
}
function addCoaches(
  layer: Container,
  materials: MaterialPalette,
  poses: ReturnType<typeof expressReviewPoses>,
  curved: boolean,
) {
  const connections = connectedExpressGangways(poses);
  poses.forEach((pose, i) => {
    const car = gpuLift(RAIL_LEVEL, () => {
      const object = createExpressCoach(
        EXPRESS_REVIEW_COACHES[i].variant,
        materials,
        0,
        false,
        pose.bogies,
        curved ? 0 : 1,
        -pose.facing,
        connections[i],
        true,
      );
      if (i === poses.length - 1) addExpressTrainTail(object, -pose.facing);
      return object;
    });
    turnObject(car, pose.angle);
    car.position.set(pose.x, pose.y);
    layer.addChild(car);
  });
  return connections.flatMap(Object.keys).length / 2;
}
