import { cargoSpec } from '../simulation/wagon-classes';
import type { CargoOrder, Vehicle } from '../shared/types';
import { flatWagonSpec } from './flat-wagon-spec';
import { flatWagonVariant } from './flat-wagon-vehicle';
import { boardCraneBase, craneMotion } from './board-crane';
import { boardCraneSite } from './board-crane-placement';
import { boardCraneOrder, craneTime } from '../simulation/point-loading';

import type { GameState } from '../shared/types';
import { gpuActive, gpuLift } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { personnelDrawing } from './personnel-drawing';
import { animateLoading } from './loading-animation';
import { RAIL_LEVEL } from './track-style';
import type { DisplayPool } from './display-pool';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';

export function drawBoardCrane(
  s: GameState,
  pool: DisplayPool<Container>,
  materials: MaterialPalette,
) {
  const site = boardCraneSite(s.network);
  if (!site) return;
  const order = s.orders.find(
    (o) => o.phase === 'working' && boardCraneOrder(s, o),
  );
  const yaw = site.angle + Math.PI;
  const share = order ? 1 - order.remaining / order.duration : 0;
  const layers = Math.ceil((1 - share) * 4);
  const key = [site.z, yaw, order?.id, layers].join('/');
  const crane = pool.take('saw:board-crane', key, () =>
    craneDrawing(layers, !!order, yaw, site.z, materials),
  );
  crane.position.set(site.x, site.y);
  const deck = order ? boardHeight(s.vehicles[order.vehicleId]) : 0;
  const time = order ? craneTime(order) : 0;
  const build = (t: number) =>
    craneMotion(t, 0.15 + Math.max(0, layers - 1) * 0.26, deck, site.z);
  animateLoading(crane, build, time, yaw, materials);
  if (gpuActive()) turnObject(crane, yaw);
}

function craneDrawing(
  layers: number,
  staffed: boolean,
  yaw: number,
  z: number,
  materials: MaterialPalette,
) {
  return gpuLift(z, () =>
    personnelDrawing(
      boardCraneBase(layers, staffed),
      gpuActive() ? 0 : yaw,
      'Holzkran',
      materials,
    ),
  );
}

function boardHeight(v: Vehicle) {
  const variant = flatWagonVariant(v);
  const spec = variant && flatWagonSpec(variant);
  const floor = spec && spec.bayPlatform ? spec.floor + 0.1 : 1.42;
  const capacity = cargoSpec(v.model, 'Schnittholz')?.amount ?? v.capacity;
  const layers = v.load <= 0 ? 0 : v.load < capacity * 0.75 ? 2 : 5;
  return RAIL_LEVEL + floor + layers * 0.13;
}

export function drawLogCrane(
  pool: DisplayPool<Container>,
  materials: MaterialPalette,
  o: CargoOrder,
  spot: { x: number; y: number; z: number; yaw: number },
  rise: number,
) {
  const { z, yaw } = spot;
  const share = 1 - o.remaining / o.duration;
  const layers = Math.max(1, Math.ceil((1 - share) * 3));
  const crane = pool.take(o.id, 'logs/' + layers + '/' + z + '/' + yaw, () =>
    gpuLift(z, () =>
      personnelDrawing(
        boardCraneBase(layers, true, true),
        gpuActive() ? 0 : yaw,
        'Rundholzkran',
        materials,
      ),
    ),
  );
  crane.position.set(spot.x, spot.y);
  const deck = rise + 0.1 + (share >= 0.75 ? 1.21 : share > 0 ? 0.45 : 0);
  const build = (t: number) =>
    craneMotion(t, 0.15 + (layers - 1) * 0.44, deck, z, true);
  animateLoading(crane, build, craneTime(o), yaw, materials);
  if (gpuActive()) turnObject(crane, yaw);
}
