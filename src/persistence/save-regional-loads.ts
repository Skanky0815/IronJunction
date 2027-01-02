import type { GameState } from '../shared/types';
import type { RegionalLoad } from '../shared/district-freight';
import { cargoSpec } from '../simulation/wagon-classes';
import { industry, storeConfig } from '../simulation/industries';
import { operatingRegion } from '../levels/regions';
import { remoteId } from '../levels/network/regional-sites';

function validOrigin(s: GameState, w: RegionalLoad) {
  const pos = s.transfers.parkedWagons.find((p) => p.vehicleId === w.vehicleId);
  if (!pos || pos.move) return false;
  const e = operatingRegion(s).places[pos.neighbourId]?.economy;
  return e?.kind === 'sites'
    ? e.sites.some((x) => remoteId(e, x.id) === w.source)
    : w.source === pos.neighbourId;
}

function validLoad(s: GameState, w: RegionalLoad) {
  const v = s.vehicles[w.vehicleId];
  return (
    v?.kind === 'wagon' &&
    v.id.startsWith('reserve-') &&
    v.orderId === null &&
    validOrigin(s, w) &&
    industry(w.source, s)?.external &&
    industry(w.target, s)?.external &&
    storeConfig(w.source, w.commodity, s)?.role === 'output' &&
    storeConfig(w.target, w.commodity, s)?.role === 'input' &&
    typeof w.unloaded === 'boolean' &&
    Number.isFinite(w.arrival) &&
    w.arrival >= 0 &&
    Number.isFinite(w.returnAt) &&
    w.returnAt >= w.arrival &&
    Number.isFinite(w.amount) &&
    w.amount > 0 &&
    w.amount <= (cargoSpec(v.model, w.commodity)?.amount ?? 0) &&
    v.load === (w.unloaded ? 0 : w.amount) &&
    v.cargo === (w.unloaded ? 'Leer' : w.commodity) &&
    v.destination === (w.unloaded ? null : industry(w.target, s).name)
  );
}

export function validateRegionalLoads(s: GameState) {
  const region = s.region!;
  const loads = region.loads ?? [];
  if (
    !Array.isArray(loads) ||
    new Set(loads.map((w) => w.vehicleId)).size !== loads.length ||
    loads.some((w) => !validLoad(s, w)) ||
    (region.nextCollection !== undefined &&
      (!Number.isFinite(region.nextCollection) || region.nextCollection < 0))
  )
    throw Error('Ungültiger regionaler Wagenumlauf.');
}
