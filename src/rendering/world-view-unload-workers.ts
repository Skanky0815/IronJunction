import { bayCovered } from '../shared/bay-covered';
import { visibleNear } from './camera-transform';
import { specialHandling, drawTransfer } from './freight-transfer';
import { isRampFreight } from './ramp-freight';
import { drawBoardCrane, drawLogCrane } from './world-board-crane';
import { boardCraneOrder, logCraneOrder } from '../simulation/point-loading';
import { isTimber, timberSkids, timberMotion } from './timber-handling';
import { flatWagonVariant } from './flat-wagon-vehicle';
import { flatWagonSpec } from './flat-wagon-spec';
import { isDairy } from './cold-freight';
import { sackFor } from './freight-sacks';
import { skids, rollBarrel } from './barrel-skids';
import { unloadingPile } from './bulk-unloading';
import { wagonClass } from '../simulation/wagon-classes';
import { PWPOST_DOORS } from './pwpost-spec';
import { FISCHWAGEN } from '../shared/fischwagen-geometry';
import { handoff, rampCart } from './ramp-handoff';
import { shovelSite, shovelParts } from './bulk-shoveling';
import { animateLoading } from './loading-animation';
import { RAIL_LEVEL } from './track-style';
import type { CargoDoors } from '../simulation/cargo-doors';
import { prDoorX } from '../shared/pr-local';
import { bayPost, oldPost, isLocalVan } from '../shared/bay-local-spec';
import { isEsslingen } from '../shared/esslingen';
import { beerDimensions } from '../shared/beer-wagon';
import { levelObjects } from './object-placement';
import { loadingSiding } from '../simulation/industries';
import type { MaterialPalette } from './coal-materials';
import type { Container } from './scene';
import type { CargoOrder, GameState, LoadingSite } from '../shared/types';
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
import { loadingSection } from '../simulation/loading-siding';
import { heightAt } from '../simulation/track-height';
import { rampHeight } from './loading-layout';
import type { FrameDraw } from './world-view-overlays';

export const WORKER_GAP = 2.5;

type Pose = ReturnType<typeof vehiclePoses>[number];
export type WorkerSpot = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  side: number;
  hinge: number;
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
      parksForCargo(o.site, s),
  );
}

const progress = (o: CargoOrder) =>
  o.duration > 0 ? 1 - o.remaining / o.duration : 1;

function goodsOf(o: CargoOrder): GangGoods {
  if (isRampFreight(o.commodity)) return o.commodity;
  if (isDairy(o.commodity)) return o.commodity;
  const sack = sackFor(o.commodity);
  if (sack) return sack;
  if (o.commodity === 'Bier' || o.commodity === 'Leere Fässer') return 'beer';
  if (o.commodity === 'Kohle') return 'coal';
  if (o.commodity === 'Seefisch') return 'fish';
  if (o.commodity === 'Schnittholz') return 'boards';
  if (o.commodity === 'Rundholz') return 'logs';
  return o.commodity === 'Post' || o.commodity === 'Expressgut'
    ? 'parcels'
    : 'crates';
}

function movableCargo(o: CargoOrder) {
  return (
    isTimber(goodsOf(o)) ||
    ['fish', 'parcels', 'beer'].includes(goodsOf(o)) ||
    isDairy(o.commodity) ||
    !!sackFor(o.commodity) ||
    o.commodity === 'Stückgut' ||
    isRampFreight(o.commodity)
  );
}

function rampFill(o: CargoOrder) {
  const done = progress(o);
  const fraction = o.operation === 'load' ? 1 - done : done;
  return Math.max(1, Math.ceil(fraction * FILL_STEPS)) / FILL_STEPS;
}

function cargoOpening(model: string, o: CargoOrder) {
  const variant = flatWagonVariant({ model });
  if (
    variant?.startsWith('mffe') ||
    variant === 'bay258-cab' ||
    variant === 'bay301-cab'
  )
    return -flatWagonSpec(variant).bodyShift;
  const milk = bayCovered(model);
  if (milk)
    return milk.doors[Number(milk.doors.length === 2 && progress(o) >= 0.5)];
  const key = wagonClass(model)?.key;
  if (key === 'pwpost' || key === 'post') return PWPOST_DOORS[0];
  if (key === 'oldPost')
    return o.commodity === 'Post' ? oldPost.doorOffset : -oldPost.doorOffset;
  if (key === 'post4u') return -1.72;
  if (key === 'fischwagen') return FISCHWAGEN.hatchX[0];
  return prDoorX(model) ?? 0;
}

function workerCenter(s: GameState, o: CargoOrder, pose: Pose) {
  const v = s.vehicles[o.vehicleId];
  const dx =
    v.model === bayPost.name
      ? bayPost.door * pose.direction * v.facing
      : o.commodity === 'Bier' && !isEsslingen(v)
        ? beerDimensions(v.brakeCab).center * pose.direction * v.facing
        : cargoOpening(v.model, o) * pose.direction * v.facing;
  return sample(s.network.edges[pose.edgeId].geometry, pose.distance + dx);
}

function doorHinge(s: GameState, o: CargoOrder, pose: Pose, side: number) {
  if (o.commodity !== 'Bier') return 1;
  if (isEsslingen(s.vehicles[o.vehicleId])) return 0;
  return side * pose.direction * s.vehicles[o.vehicleId].facing;
}

export function hasShed(s: GameState, edge: string, visible: DOMStringMap) {
  return levelObjects(s.network).some(
    (obj) =>
      obj.kind === 'goodsShed' &&
      obj.tracks?.includes(edge) &&
      visible[obj.building] === 'complete',
  );
}
export function workerSpot(
  s: GameState,
  o: CargoOrder,
  pose: Pose,
  shed = true,
): WorkerSpot | null {
  const section = loadingSection(pose.edgeId, s.network);
  if (!section) return null;
  if ((section.main ?? pose.edgeId) !== loadingSiding(o.site, s.network))
    return null;
  const side = loadingZone(s.network, pose.edgeId as LoadingSite).side;
  if (!side) return null;
  const geometry = s.network.edges[pose.edgeId].geometry,
    q = workerCenter(s, o, pose);
  const ramp = section.ramp?.requiresShed && !shed ? undefined : section.ramp;
  return {
    x: q.x,
    y: q.y,
    z: ramp
      ? rampHeight(ramp) + heightAt(geometry, pose.distance)
      : workerGround(s, q, side),
    yaw: q.angle + (side < 0 ? Math.PI : 0),
    side,
    hinge: doorHinge(s, o, pose, side),
    ramp: !!ramp,
    role: section.role ?? 'brakeman',
    goods: goodsOf(o),
    fill: rampFill(o),
  };
}

function workerGround(
  s: GameState,
  q: ReturnType<typeof sample>,
  side: number,
) {
  return bedHeight(s.network, {
    x: q.x - Math.sin(q.angle) * side * WORKER_GAP,
    y: q.y + Math.cos(q.angle) * side * WORKER_GAP,
  });
}

function createGang(
  spot: WorkerSpot,
  id: string,
  materials: MaterialPalette,
  loading: boolean,
  site: ReturnType<typeof shovelSite>,
  relay: boolean,
  rise: number,
) {
  const angle = gpuActive() ? 0 : spot.yaw;
  const { role, goods, ramp, fill, hinge } = spot;
  const parts =
    loading && goods !== 'beer' && !relay
      ? loadingCrew(ramp)
      : gangParts(role, goods, ramp, fill, hinge, !!site, relay);
  if (goods === 'logs') parts.push(timberSkids(rise));
  else if (relay && goods !== 'Rohmilch' && goods !== 'boards')
    parts.push(goods === 'beer' ? skids(rise) : rampCart(isDairy(goods)));
  if (site) parts.push(...unloadingPile(site, fill));
  return gpuLift(spot.z, () => personnelDrawing(parts, angle, id, materials));
}

const motion =
  typeof matchMedia === 'function'
    ? matchMedia('(prefers-reduced-motion: reduce)')
    : undefined;
function materialDetail(frame: FrameDraw, o: CargoOrder) {
  if (
    ![
      'Vieh',
      'Pferde',
      'Teer',
      'Petroleum',
      'Schienen',
      'Stahlprofile',
      'Gebrannter Kalk',
      'Schotter',
      'Kalkstein',
    ].includes(o.commodity)
  )
    return true;
  return !motion?.matches && frame.scale >= 7;
}
function inView(frame: FrameDraw, pose: Pose) {
  return (
    !frame.view ||
    !!frame.props.cabLook ||
    visibleNear(frame.view, frame.element, pose, 18)
  );
}
export function drawUnloadWorkers(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: Pose[],
  materials: MaterialPalette,
  doorOf: (id: string) => CargoDoors | undefined,
) {
  drawBoardCrane(frame.s, pool, materials);
  const byId = new Map(poses.filter((p) => !p.offstage).map((p) => [p.id, p]));
  const shown: string[] = [];
  for (const o of workOrders(frame.s, byId)) {
    const pose = byId.get(o.vehicleId);
    if (!pose || !inView(frame, pose)) continue;
    const shed = hasShed(frame.s, pose.edgeId, frame.element.dataset);
    const spot = workerSpot(frame.s, o, pose, shed);
    if (!spot) continue;
    const door = doorOf(o.vehicleId);
    const args = [pool, materials, frame.s, pose, spot, o, door] as const;
    if (specialHandling(o, frame.s.vehicles[o.vehicleId]))
      drawTransfer(...args, !materialDetail(frame, o));
    else drawGang(frame.s, pool, materials, pose, spot, o, door);
    shown.push(o.vehicleId);
  }
  pool.sweep();
  frame.element.dataset.unloadWorkers = shown.join(',');
}

export function workOrders(s: GameState, poses: ReadonlyMap<string, Pose>) {
  const orders = unloadingOrders(s);
  for (const o of s.orders) {
    if (o.operation !== 'load' || o.phase !== 'working') continue;
    if (boardCraneOrder(s, o)) continue;
    const edge = poses.get(o.vehicleId)?.edgeId ?? o.site;
    const section = loadingSection(edge, s.network);
    if (section?.loadingCrew === false) continue;
    if (
      isLocalVan(s.vehicles[o.vehicleId].model) ||
      specialHandling(o, s.vehicles[o.vehicleId]) ||
      movableCargo(o) ||
      (section?.loadingCrew ?? loadingSection(o.site, s.network)?.loadingCrew)
    )
      orders.push(o);
  }
  return orders;
}

function gangKey(
  s: GameState,
  o: CargoOrder,
  spot: WorkerSpot,
  inside: boolean,
) {
  const loading =
    o.operation === 'load' && !isLocalVan(s.vehicles[o.vehicleId].model);
  const key = [
    loading,
    o.operation,
    spot.role,
    spot.goods,
    spot.ramp,
    inside ? o.commodity : null,
    spot.fill,
    spot.hinge,
    spot.z.toFixed(2),
  ].join('/');
  return { loading, key };
}
function shovelAt(s: GameState, o: CargoOrder, pose: Pose, door?: CargoDoors) {
  if (o.operation !== 'unload' || !door || door.door < 0.99 || !door.doorSide)
    return;
  const rail =
    RAIL_LEVEL + heightAt(s.network.edges[pose.edgeId].geometry, pose.distance);
  return shovelSite(s.vehicles[o.vehicleId], door.doorSide, rail);
}

function workerMotion(
  o: CargoOrder,
  spot: WorkerSpot,
  site: ReturnType<typeof shovelSite>,
  relay: boolean,
  rise: number,
) {
  const goods = spot.goods;
  if (isTimber(goods))
    return (time: number) =>
      timberMotion(goods, time, o.operation === 'load', spot.z, rise);
  if (site) return (time: number) => shovelParts(site, time);
  if (relay && spot.goods === 'beer')
    return (time: number) =>
      rollBarrel(time, o.operation === 'load', spot.hinge, spot.z, rise);
  if (relay)
    return (time: number) =>
      handoff(o.commodity, time, spot.z, spot.ramp, o.operation === 'load');
}

function drawGang(
  s: GameState,
  pool: DisplayPool<Container>,
  materials: MaterialPalette,
  pose: Pose,
  spot: WorkerSpot,
  o: CargoOrder,
  door?: CargoDoors,
) {
  if (logCraneOrder(o))
    return drawLogCrane(pool, materials, o, spot, deckRise(s, pose, spot));
  const site = shovelAt(s, o, pose, door);
  const relay =
    isTimber(spot.goods) || (movableCargo(o) && (door?.door ?? 0) >= 0.99);
  const rise = deckRise(s, pose, spot);
  const { loading, key } = gangKey(s, o, spot, !!site);
  const worker = pool.take(o.id, key + relay + rise.toFixed(2), () =>
    createGang(spot, o.vehicleId, materials, loading, site, relay, rise),
  );
  const build = workerMotion(o, spot, site, relay, rise);
  const elapsed = o.duration - o.remaining;
  if (build) animateLoading(worker, build, elapsed, spot.yaw, materials);
  worker.position.set(spot.x, spot.y);
  if (gpuActive()) turnObject(worker, spot.yaw);
}

function deckRise(s: GameState, pose: Pose, spot: WorkerSpot) {
  if (!isTimber(spot.goods) && spot.goods !== 'beer') return 0;
  const variant = flatWagonVariant(s.vehicles[pose.id]);
  const deck =
    spot.goods === 'beer' ? 1.34 : variant ? flatWagonSpec(variant).floor : 1.3;
  return (
    RAIL_LEVEL +
    heightAt(s.network.edges[pose.edgeId].geometry, pose.distance) +
    deck -
    spot.z
  );
}
