import { sample } from '../simulation/geometry';
import { loadingWorld } from '../test-levels/loading-world';
import { applyCommand } from '../simulation/engine';
import { book } from '../simulation/ledger';
import { deliverPurchases } from '../simulation/procurement';
import { locomotiveClasses } from '../simulation/locomotive-classes';
import { offstageAt } from '../simulation/portals';
import { validateSave } from '../persistence/save';
import type { GameState } from '../shared/types';

export function locomotiveComparisonGameSetup() {
  const s = loadingWorld();
  book(s, 'Zugleistung', 1000000, 'Guthaben für lokale Lokomotivprobe');
  for (const key of ['t3', 't11', 'g8', 'p8'])
    applyCommand(s, {
      type: 'buyVehicle',
      model: locomotiveClasses.find((c) => c.key === key)!.model,
    });
  applyCommand(s, { type: 'requestFreight' });
  s.freight!.incomingIds.push(...deliverPurchases(s, s.freight!.visit, 0, 200));
  const ids = s.purchases.map((p) => p.id);
  ids.forEach((id, i) => placeLocomotive(s, id, i));
  parkOtherTrains(s);
  s.freight!.enabled = false;
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}

function placeLocomotive(s: GameState, id: string, track: number) {
  const source = s.consists.find((c) => c.id === s.freight!.consistId)!;
  source.vehicleIds = source.vehicleIds.filter((v) => v !== id);
  s.vehicles[id].facing = 1;
  s.consists.push({
    ...source,
    id: `lokvergleich-${track}`,
    vehicleIds: [id],
    offstage: undefined,
    path: [{ edgeId: `g${track}`, direction: 1 }],
    head: alignedHead(s, `g${track}`),
    speed: 0,
    target: null,
    status: `Lokvergleich · ${s.vehicles[id].model}`,
  });
  s.consists = s.consists.filter((c) => c.vehicleIds.length);
}

function parkOtherTrains(s: GameState) {
  for (const c of s.consists.filter(
    (c) =>
      !c.status.startsWith('Lokvergleich ·') &&
      !s.transfers.parkedWagons.some((w) => c.vehicleIds.includes(w.vehicleId)),
  )) {
    const length = c.vehicleIds.reduce((n, id) => n + s.vehicles[id].length, 0);
    Object.assign(c, offstageAt(s.network.portals[0], length));
  }
}

function alignedHead(s: GameState, edgeId: string) {
  const target = sample(s.network.edges.g0.geometry, 240).x;
  const geometry = s.network.edges[edgeId].geometry;
  let low = 0,
    high = geometry.length;
  const forward = sample(geometry, high).x > sample(geometry, 0).x;
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (sample(geometry, middle).x < target === forward) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}
