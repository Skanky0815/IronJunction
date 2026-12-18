import { alignTable, ANGLE } from '../simulation/turntable';
import type { GameState } from '../shared/types';
import { stations } from '../shared/district';
import { createDistrict } from '../simulation/district';
import { districtSnapshot, unpackDistrict } from '../simulation/district-save';
import { validateNetwork, validateParameters } from './save-shape';
import { validateConsists } from './save-consists';

function validateSite(s: GameState, base: GameState, time: number) {
  if (
    !s ||
    s.version !== base.version ||
    s.time !== time ||
    s.district?.station !== base.district!.station ||
    s.neighbours
  )
    throw Error('Unvollständiger Netzspielstand.');
  s.switchDefaults = base.switchDefaults;
  const knownVehicles = Object.fromEntries(
    Object.keys(s.vehicles).map((id) => [
      id,
      base.vehicles[id] ?? s.vehicles[id],
    ]),
  );
  const ctx = { s, base, knownVehicles };
  validateParameters(ctx);
  if (base.turntable) {
    const t = s.turntable;
    if (
      !t ||
      !Number.isFinite(t.angle) ||
      Math.abs(t.angle) > 2 * ANGLE ||
      ![0, 1, -1, 2, -2].includes(t.target / ANGLE)
    )
      throw Error('Ungültige Stellung der Drehscheibe.');
    if (t.angle || t.target)
      alignTable(base.network, t.angle, t.angle === t.target);
  }
  validateNetwork(ctx);
  for (const id of Object.keys(s.vehicles)) {
    const v = s.vehicles[id];
    if (
      v.id !== id ||
      !Number.isFinite(v.length) ||
      v.length <= 0 ||
      !Number.isFinite(v.load)
    )
      throw Error('Ungültiges Fahrzeug im Netz.');
  }
  validateConsists(ctx);
}

export function validateDistrict(value: GameState) {
  const s = structuredClone(value);
  const d = s.district!;
  if (
    !stations.some(([id]) => id === d.station) ||
    !Number.isFinite(s.time) ||
    !Array.isArray(d.journeys) ||
    !d.branch ||
    !Array.isArray(d.plan) ||
    !s.neighbours ||
    Object.keys(s.neighbours).length !== 2
  )
    throw Error('Unbekanntes Bahnnetz.');
  const base = createDistrict(d.station);
  for (const [key] of stations)
    if (key !== d.station) validateSite(s.neighbours[key]!, base[key], s.time);
  const states = unpackDistrict(s);
  validateSite(s, base[d.station], s.time);
  const w = states.westhafen;
  for (const service of ['passenger', 'express', 'rapid', 'goods'] as const) {
    const r = w.westhafenRuns?.find((r) => r.service === service);
    const t = states.falkenried[service];
    if (
      !r ||
      !t ||
      !w.consists.some((c) => c.id === r.consistId) ||
      !states.falkenried.consists.some((c) => c.id === t.consistId)
    )
      throw Error('Zuglauf fehlt im Netz.');
  }
  for (const j of d.journeys)
    if (
      !Number.isFinite(j.departed) ||
      (j.arrived !== undefined &&
        (!Number.isFinite(j.arrived) || j.arrived > s.time)) ||
      !Number.isFinite(j.released) ||
      j.released > s.time ||
      j.departed > j.released ||
      (j.arrived !== undefined && j.arrived < j.released)
    )
      throw Error('Ungültige Zugmeldung.');
  return districtSnapshot(states, s);
}
