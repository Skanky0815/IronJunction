import { craneLocations, craneBase } from './crane-sites';
import type { GameState, Network, Vehicle } from '../shared/types';
import { sandFillingAnchors } from '../shared/vehicle-sand-anchors';
import { vehicleParts } from '../shared/vehicle-parts';
import { vehiclePartPoses } from './vehicle-part-poses';
import { vehiclePoses } from './track';
import { sample } from './geometry';
import { supplyCapacity } from './locomotive-classes';
import { book } from './ledger';
import { ownVehicle } from './prices';

export { SAND_STOCK } from './level-depot';
export const SAND_PRICE = 0.02;
export const SAND_REACH = 3.6;
export function sandSites(n: Network) {
  return craneLocations(n).flatMap(({ plan, ...site }) =>
    plan.kind === 'sand'
      ? [
          {
            ...site,
            kind: plan.kind,
            industry: plan.industry,
            ground: craneBase(site, SAND_REACH),
          },
        ]
      : [],
  );
}
export function sandSite(n: Network, id?: string) {
  const sites = sandSites(n).filter(
    (site) => id === undefined || site.id === id,
  );
  return sites.length === 1 ? sites[0] : null;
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
export function sandConnection(s: GameState, id: string, siteId?: string) {
  return connectedSandTower(s, id, siteId)?.position ?? null;
}
export function connectedSandTower(s: GameState, id: string, siteId?: string) {
  const pose = vehiclePoses(s).find((p) => p.id === id && !p.offstage);
  if (!pose) return null;
  const parts = Object.fromEntries(
    vehiclePartPoses(s, id).map((p) => [p.partId, p]),
  );
  const anchors = sandFillingAnchors(s.vehicles[id].model, pose, parts);
  for (const site of sandSites(s.network)) {
    if (
      site.edgeId !== pose.edgeId ||
      (siteId !== undefined && site.id !== siteId)
    )
      continue;
    const position = anchors.find(
      ({ position: p }) =>
        Math.abs(along(site, p)) <= 0.05 &&
        Math.hypot(p.x - site.track.x, p.y - site.track.y) < 0.35,
    )?.position;
    if (position) return { site, position };
  }
  return null;
}
export function sandReason(s: GameState, v: Vehicle) {
  const connected = connectedSandTower(s, v.id);
  if (!connected) return 'Lok am Sandturm ausrichten.';
  if (
    s.consists.some(
      (c) =>
        c.service?.kind === 'sand' &&
        c.vehicleIds[0] !== v.id &&
        sandConnection(s, c.vehicleIds[0], connected.site.id),
    )
  )
    return 'Sandturm bereits belegt.';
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
