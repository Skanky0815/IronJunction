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
