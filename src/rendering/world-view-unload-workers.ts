import type { Container } from 'pixi.js';
import type { CargoOrder, GameState } from '../shared/types';
import { sample } from '../simulation/geometry';
import { loadingZone } from '../simulation/loading-zones';
import { parksForCargo } from '../simulation/cargo-labels';
import type { vehiclePoses } from '../simulation/track';
import type { DisplayPool } from './display-pool';
import { gpuActive, gpuLift } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { point } from './modular/assembly';
import { personnelDrawing } from './personnel-drawing';
import { placedPersonnel } from './personnel-model';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { GOODS_SHED } from './village-goods-shed';
import type { FrameDraw } from './world-view-overlays';

export const WORKER_GAP = 2.5;
const RAMP_GAP = GOODS_SHED.trackGap + 0.8;

type Pose = ReturnType<typeof vehiclePoses>[number];
export type WorkerSpot = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  role: 'fireman' | 'brakeman';
};

export function unloadingOrders(s: GameState) {
  return s.orders.filter(
    (o) =>
      o.phase === 'working' &&
      o.operation === 'unload' &&
      parksForCargo(o.site),
  );
}

export function workerSpot(
  s: GameState,
  o: CargoOrder,
  pose: Pose,
  shed = true,
) {
  const side = loadingZone(s.network, o.site).side;
  if (!side || pose.edgeId !== o.site) return null;
  const q = sample(s.network.edges[o.site].geometry, pose.distance),
    ramp = shed && o.site === 'goodsShed',
    gap = side * (ramp ? RAMP_GAP : WORKER_GAP),
    at = {
      x: q.x - Math.sin(q.angle) * gap,
      y: q.y + Math.cos(q.angle) * gap,
    };
  return {
    ...at,
    z: ramp ? GOODS_SHED.floor : bedHeight(s.network, at),
    yaw: q.angle + (side > 0 ? -Math.PI / 2 : Math.PI / 2),
    role: o.site === 'coal' ? 'fireman' : 'brakeman',
  } satisfies WorkerSpot;
}

function createWorker(spot: WorkerSpot, id: string) {
  const angle = gpuActive() ? 0 : spot.yaw;
  return gpuLift(spot.z, () =>
    personnelDrawing(placedPersonnel(spot.role, point()), angle, id),
  );
}

export function drawUnloadWorkers(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Pose[],
) {
  const byId = new Map(poses.filter((p) => !p.offstage).map((p) => [p.id, p]));
  const shown: string[] = [],
    shed = frame.element.dataset.goodsShedBuilding === 'complete';
  for (const o of unloadingOrders(frame.s)) {
    const pose = byId.get(o.vehicleId),
      spot = pose && workerSpot(frame.s, o, pose, shed);
    if (!spot) continue;
    const key = `${spot.role}/${spot.z.toFixed(2)}`;
    const worker = pool.take(o.id, key, () => createWorker(spot, o.vehicleId));
    worker.position.set(spot.x, spot.y);
    if (gpuActive()) turnObject(worker, spot.yaw);
    shown.push(o.vehicleId);
  }
  pool.sweep();
  frame.element.dataset.unloadWorkers = shown.join(',');
}
