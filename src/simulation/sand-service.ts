import type { GameState, Network, Vehicle } from '../shared/types';
import { sandFillingAnchors } from '../shared/vehicle-sand-anchors';
import { vehicleParts } from '../shared/vehicle-parts';
import { vehiclePartPoses } from './vehicle-part-poses';
import { vehiclePoses } from './track';
import { sample } from './geometry';
import { supplyCapacity } from './locomotive-classes';
import { book } from './ledger';
import { ownVehicle } from './prices';

export const SAND_STOCK = 1500;
export const SAND_PRICE = 0.02;
export const SAND_REACH = 3.6;
export function sandSite(network: Network) {
  const edge = network.edges.shed;
  if (!edge || edge.geometry.length < 100) return null;
  const distance = edge.geometry.length - 82;
  const p = sample(edge.geometry, distance);
  return {
    id: 'sand' as const,
    edgeId: edge.id,
    distance,
    restAngle: p.angle,
    track: { x: p.x, y: p.y },
    ground: {
      x: p.x + Math.sin(p.angle) * SAND_REACH,
      y: p.y - Math.cos(p.angle) * SAND_REACH,
    },
  };
}
type Site = NonNullable<ReturnType<typeof sandSite>>;
function along(site: Site, p: { x: number; y: number }) {
  return (
    (p.x - site.track.x) * Math.cos(site.restAngle) +
    (p.y - site.track.y) * Math.sin(site.restAngle)
  );
}
export function sandOffset(n: Network, v: Vehicle, site: Site, sign: number) {
  const geometry = n.edges[site.edgeId].geometry;
  const pose = (d: number) => {
    const p = sample(geometry, d);
    return { ...p, angle: p.angle + (sign < 0 ? Math.PI : 0) };
  };
  let center = site.distance;
  for (let i = 0; i < 4; i++) {
    const parts = Object.fromEntries(
      vehicleParts(v.model, v.length).map((part) => [
        part.id,
        pose(center + sign * part.center),
      ]),
    );
    const anchor = sandFillingAnchors(v.model, pose(center), parts)[0];
    if (!anchor) return null;
    center -= along(site, anchor.position);
  }
  return site.distance - center;
}
export function sandConnection(s: GameState, id: string) {
  const site = sandSite(s.network);
  const pose = vehiclePoses(s).find((p) => p.id === id && !p.offstage);
  if (!site || pose?.edgeId !== site.edgeId) return null;
  const parts = Object.fromEntries(
    vehiclePartPoses(s, id).map((p) => [p.partId, p]),
  );
  const anchors = sandFillingAnchors(s.vehicles[id].model, pose, parts);
  return (
    anchors.find(
      ({ position: p }) =>
        Math.abs(along(site, p)) <= 0.05 &&
        Math.hypot(p.x - site.track.x, p.y - site.track.y) < 0.35,
    )?.position ?? null
  );
}
export function sandReason(s: GameState, v: Vehicle) {
  if (!sandConnection(s, v.id)) return 'Lok am Sandturm ausrichten.';
  if (v.sand >= supplyCapacity(v).sand) return 'Sandbehälter bereits voll.';
  if (s.workshop.sand <= 0) return 'Sandlager leer.';
  return null;
}
export function finishSand(s: GameState, v: Vehicle) {
  const amount = Math.min(s.workshop.sand, supplyCapacity(v).sand - v.sand);
  if (amount <= 0) return;
  s.workshop.sand -= amount;
  v.sand += amount;
  if (ownVehicle(v))
    book(s, 'Sand', -amount * SAND_PRICE, `Sand · ${v.number} · ${amount} kg`);
}
