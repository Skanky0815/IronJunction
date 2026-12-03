import { vehicleParts } from './vehicle-parts';
import type { VehiclePartId } from './vehicle-parts';
import type { Point } from './types';
export type ServicePoint = Point & { z: number };
export type ServiceAnchor = {
  id: string;
  part?: VehiclePartId;
  position: ServicePoint;
  evidence: 'provisional' | 'verified';
};
const WATER_ANCHORS: Readonly<Record<string, readonly ServiceAnchor[]>> = {
  'Preußische T 11': [
    {
      id: 'water-left',
      part: 'body',
      position: { x: -0.8, y: -1, z: 2.5 },
      evidence: 'provisional',
    },
    {
      id: 'water-right',
      part: 'body',
      position: { x: -0.8, y: 1, z: 2.5 },
      evidence: 'provisional',
    },
  ],
  'Preußische G 8.1': [
    {
      id: 'tender-water-left',
      part: 'tender',
      position: { x: -2.65, y: -0.7, z: 2.6 },
      evidence: 'provisional',
    },
    {
      id: 'tender-water-right',
      part: 'tender',
      position: { x: -2.65, y: 0.7, z: 2.6 },
      evidence: 'provisional',
    },
  ],
  'Preußische T 3': [
    {
      id: 'water-left',
      position: { x: 0.45, y: -0.6, z: 2.35 },
      evidence: 'provisional',
    },
    {
      id: 'water-right',
      position: { x: 0.45, y: 0.6, z: 2.35 },
      evidence: 'provisional',
    },
  ],
};

type Pose = Point & { angle: number };
function anchorPose(
  model: string,
  anchor: ServiceAnchor,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  const id = anchor.part ?? 'body';
  if (parts?.[id]) return parts[id]!;
  const part = vehicleParts(
    model,
    model === 'Preußische G 8.1' ? 18.29 : 0,
  ).find((p) => p.id === id);
  const offset = part?.center ?? 0;
  return {
    x: pose.x + Math.cos(pose.angle) * offset,
    y: pose.y + Math.sin(pose.angle) * offset,
    angle: pose.angle,
  };
}
export function waterFillingAnchors(
  model: string,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return serviceAnchors(WATER_ANCHORS[model] ?? [], model, pose, parts);
}
export function serviceAnchors(
  anchors: readonly ServiceAnchor[],
  model: string,
  pose: Pose,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return anchors.map((anchor) => {
    const p = anchorPose(model, anchor, pose, parts);
    return {
      ...anchor,
      position: {
        x:
          p.x +
          anchor.position.x * Math.cos(p.angle) -
          anchor.position.y * Math.sin(p.angle),
        y:
          p.y +
          anchor.position.x * Math.sin(p.angle) +
          anchor.position.y * Math.cos(p.angle),
        z: anchor.position.z,
      },
    };
  });
}
export function nearestWaterAnchor(
  model: string,
  pose: Pose,
  crane: Point,
  parts?: Partial<Record<VehiclePartId, Pose>>,
) {
  return (
    waterFillingAnchors(model, pose, parts).sort(
      (a, b) =>
        Math.hypot(a.position.x - crane.x, a.position.y - crane.y) -
        Math.hypot(b.position.x - crane.x, b.position.y - crane.y),
    )[0] ?? null
  );
}
