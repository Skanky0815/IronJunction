import type { CargoOrder, Vehicle, GameState } from '../shared/types';
import { cargoWaitReason } from '../simulation/cargo';
import type { CargoDoors } from '../simulation/cargo-doors';
import { heightAt } from '../simulation/track-height';
import type { vehiclePoses } from '../simulation/track';
import type { WorkerSpot } from './world-view-unload-workers';
import { RAIL_LEVEL } from './track-style';
import { point, type PlacedPart } from './modular/assembly';
import { Container } from './scene';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import { animateLoading } from './loading-animation';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { tankTransfer } from './tank-transfer';
import { tankOffset } from './kessel-plate';
import { animalTransfer } from './animal-transfer';
import { heavyTransfer } from './heavy-transfer';
import { plateTransfer } from './plate-transfer';
import { bulkTransfer } from './bulk-transfer';
import { flatWagonVariant } from './flat-wagon-vehicle';
import { flatWagonSpec } from './flat-wagon-spec';
import { isSsmlVehicle } from './ssml-vehicle';
import { industrialKind } from './industrial-load';

type Pose = ReturnType<typeof vehiclePoses>[number];
type Task = {
  o: CargoOrder;
  v: Vehicle;
  rail: number;
  face: number;
  door?: CargoDoors;
  waiting?: boolean;
};

export function specialHandling(o: CargoOrder) {
  return (
    !!industrialKind(o.commodity) ||
    ['Vieh', 'Pferde', 'Weißblech', 'Petroleum', 'Teer'].includes(
      o.commodity,
    ) ||
    (o.operation === 'load' &&
      ['Ton', 'Rübenschnitzel', 'Gebrannter Kalk'].includes(o.commodity))
  );
}

export function movingFreight(s: GameState, v: Vehicle) {
  if (!v.load || !(industrialKind(v.cargo) || v.cargo === 'Weißblech'))
    return v;
  return s.orders.some(
    (o) => o.vehicleId === v.id && o.phase === 'working' && specialHandling(o),
  )
    ? { ...v, load: 0 }
    : v;
}

function lifted(
  task: Task,
  goods: Parameters<typeof heavyTransfer>[0],
  share: number,
) {
  const { v, rail, face, o } = task;
  const variant = flatWagonVariant(v);
  const spec = variant ? flatWagonSpec(variant) : null;
  const half = spec ? spec.halfDeck - 0.4 : isSsmlVehicle(v) ? 7.1 : 4.4;
  return heavyTransfer(
    goods,
    24 * share,
    o.operation === 'load',
    rail + (spec?.floor ?? 1.3),
    half,
    face,
  );
}

function atDoor(task: Task, t: number, loading: boolean) {
  const { v, o, rail, door, face } = task;
  const open = door && door.door >= 0.99;
  const q = Math.max(0, Math.min(1, (t - 3) / (o.duration - 6)));
  if (o.commodity === 'Weißblech')
    return plateTransfer(q, loading, rail + 1.32);
  if (!open) return [];
  const horse = o.commodity === 'Pferde';
  const offset = face * (horse ? 2.5 : v.brakeCab ? -0.35 : 0);
  const parts = animalTransfer(
    horse,
    q * 23.999,
    loading,
    rail + (horse ? 1.26 : 1.29),
  );
  return parts.map((part) => ({
    ...part,
    position: { ...part.position, x: part.position.x + offset },
  }));
}

function pump({ door, o, rail, v, face }: Task, t: number) {
  const c = o.commodity,
    loading = o.operation === 'load',
    share = t / o.duration;
  return door?.doorSide
    ? tankTransfer(
        c === 'Teer',
        t,
        loading,
        rail,
        share,
        (tankOffset(v.brakeCab) + 0.34) * face,
      )
    : [];
}

function fillHopper({ o, rail, door, waiting }: Task, t: number) {
  const c = o.commodity,
    share = t / o.duration;
  const kind =
    c === 'Ton' ? 'clay' : c === 'Rübenschnitzel' ? 'pulp' : 'quicklime';
  const open =
    kind !== 'quicklime' || (door?.doorSide === 0 && door.door >= 0.99);
  return bulkTransfer(
    kind,
    t,
    rail,
    share,
    open && !waiting && o.remaining > 0.25,
  );
}

export function transferParts(task: Task, t: number): PlacedPart[] {
  const { o } = task;
  const loading = o.operation === 'load',
    share = t / o.duration;
  const c = o.commodity;
  switch (c) {
    case 'Petroleum':
    case 'Teer':
      return pump(task, t);
    case 'Vieh':
    case 'Pferde':
    case 'Weißblech':
      return atDoor(task, t, loading);
    case 'Schienen':
    case 'Stahlprofile':
    case 'Maschinen':
    case 'Größere Fahrzeuge':
      return lifted(task, c, share);
    case 'Ton':
    case 'Rübenschnitzel':
    case 'Gebrannter Kalk': {
      return fillHopper(task, t);
    }
    default:
      return [];
  }
}

export function drawTransfer(
  pool: DisplayPool<Container>,
  materials: MaterialPalette,
  s: GameState,
  pose: Pose,
  spot: WorkerSpot,
  o: CargoOrder,
  door?: CargoDoors,
) {
  const v = s.vehicles[o.vehicleId],
    face = spot.side * pose.direction * v.facing;
  const rail =
    RAIL_LEVEL +
    heightAt(s.network.edges[pose.edgeId].geometry, pose.distance) -
    spot.z;
  const waiting =
    !(__TEST_LEVELS__ && v.id === 'umschlag-probe') && !!cargoWaitReason(s, o);
  const layer = pool.take(
    o.id,
    [o.commodity, o.operation, waiting].join('/'),
    () => new Container(),
  );
  const build = (t: number) =>
    raised({ v, o, face, rail, door, waiting }, t, spot.z);
  animateLoading(layer, build, o.duration - o.remaining, spot.yaw, materials);
  layer.position.set(spot.x, spot.y);
  if (gpuActive()) turnObject(layer, spot.yaw);
}

function raised(task: Task, t: number, z: number) {
  return transferParts(task, t).map((part) => ({
    ...part,
    position: point(part.position.x, part.position.y, part.position.z + z),
  }));
}
