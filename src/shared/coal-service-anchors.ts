import { serviceAnchors } from './vehicle-service-anchors';
import type { ServiceAnchor } from './vehicle-service-anchors';
import type { VehiclePartId } from './vehicle-parts';
type Pose = { x: number; y: number; angle: number };
const COAL_ANCHORS: Readonly<Record<string, readonly ServiceAnchor[]>> = {
  'Preußische T 3': [
    {
      id: 'coal-box',
      part: 'body',
      position: { x: -2.65, y: 0, z: 2.65 },
      evidence: 'provisional',
    },
  ],
  'Preußische T 11': [
    {
      id: 'coal-box',
      part: 'body',
      position: { x: -4.25, y: 0, z: 2.8 },
      evidence: 'provisional',
    },
  ],
  'Preußische G 8.1': [
    {
      id: 'tender-coal',
      part: 'tender',
      position: { x: 1.65, y: 0, z: 2.95 },
      evidence: 'provisional',
    },
  ],
};
export function coalFillingAnchors(
  model: string,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return serviceAnchors(COAL_ANCHORS[model] ?? [], model, pose, parts);
}

export function nearestCoalAnchor(
  model: string,
  pose: Pose,
  target: { x: number; y: number },
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return (
    coalFillingAnchors(model, pose, parts).sort(
      (a, b) =>
        Math.hypot(a.position.x - target.x, a.position.y - target.y) -
        Math.hypot(b.position.x - target.x, b.position.y - target.y),
    )[0] ?? null
  );
}
