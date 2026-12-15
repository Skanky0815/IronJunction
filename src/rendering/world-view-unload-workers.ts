import type { MaterialPalette } from './coal-materials';
import type { Container } from './scene';
import type { CargoOrder, GameState } from '../shared/types';
import { sample } from '../simulation/geometry';
import { loadingZone } from '../simulation/loading-zones';
import { parksForCargo } from '../simulation/cargo-labels';
import type { vehiclePoses } from '../simulation/track';
import type { DisplayPool } from './display-pool';
import { gpuActive, gpuLift } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { personnelDrawing } from './personnel-drawing';
import { gangParts, loadingCrew } from './unload-gang-model';
import { FILL_STEPS } from './unload-gang-model';
import type { GangGoods } from './unload-gang-model';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { RAIL_LEVEL } from './track-style';
import { GOODS_SHED } from './village-goods-shed';
import type { FrameDraw } from './world-view-overlays';

export const WORKER_GAP = 2.5;

type Pose = ReturnType<typeof vehiclePoses>[number];
export type WorkerSpot = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  side: number;
  ramp: boolean;
  role: 'fireman' | 'brakeman';
  goods: GangGoods;
  fill: number;
};

export function unloadingOrders(s: GameState) {
  return s.orders.filter(
    (o) =>
      o.phase === 'working' &&
      o.operation === 'unload' &&
      parksForCargo(o.site),
  );
}

const progress = (o: CargoOrder) =>
  o.duration > 0 ? 1 - o.remaining / o.duration : 1;

function goodsOf(o: CargoOrder): GangGoods {
  if (o.commodity === 'Kohle') return 'coal';
  if (o.commodity === 'Seefisch') return 'fish';
  if (o.commodity === 'Rundholz') return 'logs';
  return o.commodity === 'Post' || o.commodity === 'Expressgut'
    ? 'parcels'
    : 'crates';
}

export function workerSpot(
  s: GameState,
  o: CargoOrder,
  pose: Pose,
  shed = true,
): WorkerSpot | null {
  const side = loadingZone(s.network, o.site).side;
  if (!side || pose.edgeId !== o.site) return null;
  const q = sample(s.network.edges[o.site].geometry, pose.distance),
    ramp = o.site === 'kwRamp' || (shed && o.site === 'goodsShed'),
    ground = {
      x: q.x - Math.sin(q.angle) * side * WORKER_GAP,
      y: q.y + Math.cos(q.angle) * side * WORKER_GAP,
    };
  return {
    x: q.x,
    y: q.y,
    z: ramp
      ? GOODS_SHED.floor + (o.site === 'kwRamp' ? RAIL_LEVEL : 0)
      : bedHeight(s.network, ground),
    yaw: q.angle + (side < 0 ? Math.PI : 0),
    side,
    ramp,
    role: o.site === 'coal' ? 'fireman' : 'brakeman',
    goods: goodsOf(o),
    fill: Math.max(1, Math.ceil(progress(o) * FILL_STEPS)) / FILL_STEPS,
  };
}

function createGang(
  spot: WorkerSpot,
  id: string,
  materials: MaterialPalette,
  loading: boolean,
) {
  const angle = gpuActive() ? 0 : spot.yaw;
  return gpuLift(spot.z, () =>
    personnelDrawing(
      loading
        ? loadingCrew(spot.ramp)
        : gangParts(spot.role, spot.goods, spot.ramp, spot.fill),
      angle,
      id,
      materials,
    ),
  );
}

export function drawUnloadWorkers(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Pose[],
  materials: MaterialPalette,
) {
  const byId = new Map(poses.filter((p) => !p.offstage).map((p) => [p.id, p]));
  const shown: string[] = [],
    shed = frame.element.dataset.goodsShedBuilding === 'complete';
  for (const o of workOrders(frame.s)) {
    const pose = byId.get(o.vehicleId),
      spot = pose && workerSpot(frame.s, o, pose, shed);
    if (!spot) continue;
    const key = `${o.operation}/${spot.role}/${spot.goods}/${spot.ramp}/${spot.fill}/${spot.z.toFixed(2)}`;
    const worker = pool.take(o.id, key, () =>
      createGang(spot, o.vehicleId, materials, o.operation === 'load'),
    );
    worker.position.set(spot.x, spot.y);
    if (gpuActive()) turnObject(worker, spot.yaw);
    shown.push(o.vehicleId);
  }
  pool.sweep();
  frame.element.dataset.unloadWorkers = shown.join(',');
}

function workOrders(s: GameState) {
  const orders = unloadingOrders(s);
  if (s.network.edges.kwRamp)
    orders.push(
      ...s.orders.filter(
        (o) => o.operation === 'load' && o.phase === 'working',
      ),
    );
  return orders;
}
