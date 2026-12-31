import { FELD_MODEL } from '../shared/beer-wagon';
import { beerBarrel, barrelCount } from './beer-barrel';
import { vehiclePoses } from '../simulation/track';
import { loadingSiding } from '../simulation/loading-siding';
import { cargoDoorOpening, loadingDoorSide } from '../simulation/cargo-doors';
import type { GameState, Vehicle } from '../shared/types';
import { BEER_DISPLAY } from '../shared/beer-wagon';
import { beerBounds, beerTrackPose } from './beer-wagon-vehicle';
import { placedBeerWagon } from './beer-wagon';
import { beerSigns } from './beer-wagon-lettering';
import { beerStill, hingePose, iceTilt } from './beer-wagon-motion';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import type { Container } from './scene';
import { point, transform, type PlacedPart } from './modular/assembly';
import { gpuModelOf } from './gpu/gpu-routing';
import { omkLayer, omkPalette } from './omk-paint';
import { rigidWagonScene } from './world-view-rigid-wagon';

function opening(t: number) {
  const u = Math.max(0, Math.min(1, t / 2, (8 - t) / 2));
  return u * u * (3 - 2 * u);
}
export function displayMotion(s: GameState, v: Vehicle) {
  const order = s.orders.find(
    (o) => o.vehicleId === v.id && o.commodity === 'Bier',
  );
  if (order) {
    const side = order.phase === 'working' ? loadingDoorSide(s, order) : null;
    return side
      ? { ...beerStill, side, door: cargoDoorOpening(order) }
      : beerStill;
  }
  return previewMotion(s, v);
}
function previewMotion(s: GameState, v: Vehicle) {
  const c = s.consists.find(
    (c) => c.id === BEER_DISPLAY && c.vehicleIds.includes(v.id),
  );
  if (
    !c ||
    c.speed !== 0 ||
    c.target ||
    c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive')
  )
    return beerStill;
  const poses = vehiclePoses(s);
  const wagon = poses.find((p) => p.id === v.id);
  if (!wagon) return beerStill;
  const site = loadingSiding(wagon.edgeId, s.network);
  const side = loadingDoorSide(s, { site, vehicleId: v.id }, poses);
  if (!side) return beerStill;
  const t = s.time % 24;
  return {
    ...beerStill,
    side,
    ice: opening(t),
    door: opening(t - 7),
    cab: v.brakeCab ? opening(t - 15) : 0,
    brake: v.brakeCab ? opening(t - 14) : 0,
  };
}
const movable = (id: string) => /:(door|cab-door|lid|crank)\b/.test(id);
function prepare(object: Container, p: PlacedPart, palette: MaterialPalette) {
  const lid = p.id.includes(':lid:');
  const angle = lid ? Math.PI / 2 : 0;
  const local = { ...p, position: point(), angle };
  const layer = object.addChild(omkLayer([local], palette, false));
  const model = gpuModelOf(layer);
  return (yaw: number, m: typeof beerStill) => {
    const at = transform(p.position, point(), yaw);
    layer.position.set(at.x, at.y);
    model?.place(0, 0, yaw - angle + hingePose(p, m));
    if (lid) model?.roll(iceTilt(m.ice), -0.49, 4.055);
  };
}
function animation(
  object: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const movers = parts
    .filter((p) => movable(p.id))
    .map((p) => prepare(object, p, palette));
  let previous = '';
  return (s: GameState, v: Vehicle, yaw: number) => {
    const m = displayMotion(s, v);
    const key = [yaw, m.side, m.ice, m.door, m.cab, m.brake].join('/');
    if (key === previous) return false;
    previous = key;
    for (const move of movers) move(yaw, m);
    return true;
  };
}

function wagonParts(v: Vehicle) {
  const parts = placedBeerWagon(
    v.brakeCab,
    0,
    undefined,
    v.model === FELD_MODEL,
  );
  const at = parts[0].anchors!.cargo;
  parts[0].shapes = Array.from({ length: barrelCount(v) }, (_, i) =>
    beerBarrel(
      at.x + [0, -0.69, 0.69][Math.floor(i / 2)],
      i % 2 ? 0.86 : -0.86,
      at.z,
    ),
  ).flat();
  return parts;
}
export function createWorldBeer(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  return rigidWagonScene(omkPalette(materials), wheels, {
    kind: 'bierwagen',
    parts: wagonParts,
    appearance: (v) => v.model + '/' + barrelCount(v),
    pose: beerTrackPose,
    bounds: beerBounds,
    lettering: (object, v) =>
      beerSigns(object, 0, v.brakeCab, false, v.number, v.model === FELD_MODEL),
    movable,
    animation,
  });
}
