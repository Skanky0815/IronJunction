import { expressIsAxle, expressWheelLayers } from './express-coach-wheels';
import type { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { placedExpressCoach } from './express-coach-model';
import type { ExpressVariant } from './express-coach-spec';
import type { ExpressGangways } from './express-coach-gangway';
import { coachLayer, paintCoachLayer } from './compartment-coach-paint';
import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import type { expressTrackPose } from './express-coach-track';
export function expressArticulation(
  car: Container,
  variant: ExpressVariant,
  palette: MaterialPalette,
  angle: number,
) {
  const parts = placedExpressCoach(variant, angle);
  const { bogies, wheels } = makeBogies(parts, palette);
  const gangway = new ModelLayer({ label: 'express-gangways' });
  car.addChild(...bogies, gangway);
  let last = '';
  return (
    pose: ReturnType<typeof expressTrackPose>,
    connections: ExpressGangways,
    phase = 0,
  ) => {
    wheels.forEach((update) => update(phase));
    placeBogies(bogies, pose);
    const key = JSON.stringify(connections);
    if (key === last) return;
    last = key;
    paintGangway(gangway, variant, angle, connections, palette, pose.angle);
  };
}
function placeBogies(
  bogies: ModelLayer[],
  pose: ReturnType<typeof expressTrackPose>,
) {
  for (const [i, p] of [pose.rear, pose.front].entries()) {
    const pivot = (i ? 1 : -1) * 6.5;
    turnBogie(bogies[i], p.angle);
    bogies[i].position.set(
      p.x - pose.x - Math.cos(p.angle) * pivot,
      p.y - pose.y - Math.sin(p.angle) * pivot,
    );
  }
}

function paintGangway(
  gangway: ModelLayer,
  variant: ExpressVariant,
  angle: number,
  connections: ExpressGangways,
  palette: MaterialPalette,
  yaw: number,
) {
  gangway.clear();
  paintCoachLayer(
    gangway,
    placedExpressCoach(variant, angle, [0, 0], 0, 1, connections).filter((p) =>
      p.id.startsWith('express:gangway:'),
    ),
    palette,
    false,
  );
  if (gpuActive()) gpuModelOf(gangway)?.place(0, 0, yaw);
}

function turnBogie(layer: ModelLayer, angle: number) {
  gpuModelOf(layer)?.place(0, 0, angle);
  for (const child of layer.children)
    if (child instanceof ModelLayer) gpuModelOf(child)?.place(0, 0, angle);
}

function makeBogies(
  parts: ReturnType<typeof placedExpressCoach>,
  palette: MaterialPalette,
) {
  const bogies = [-1, 1].map((end) =>
    coachLayer(
      parts.filter(
        (p) => p.id.startsWith(`express:bogie:${end}`) && !expressIsAxle(p),
      ),
      palette,
      false,
    ),
  );
  const wheels = bogies.map((layer, i) =>
    expressWheelLayers(
      layer,
      parts.filter((p) => p.id.startsWith(`express:bogie:${i ? 1 : -1}`)),
      palette,
    ),
  );
  return { bogies, wheels };
}
