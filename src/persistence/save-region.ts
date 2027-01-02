import { validateRegionalLoads } from './save-regional-loads';
import { validateVisit, visitingEngines } from './save-district-visit';
import { validateCollection, visitingFleet } from './save-collection';
import type { GameState } from '../shared/types';
import { importVehicle } from '../simulation/port-imports';
import { operatingRegion, isDistributor } from '../levels/regions';

import { cargoSpec } from '../simulation/wagon-classes';
export function regionTemplate(base: GameState) {
  return base.region
    ? {
        region: {
          fixed: true,
          district: {
            day: 0,
            next: 0,
            coal: 0,
            reserve: {},
            trains: trainTemplate,
          },
        },
        scheduledRuns: base.scheduledRuns ? [{}] : undefined,
      }
    : {};
}
export function importFleet(s: GameState) {
  if (!isDistributor(s) && !s.region?.dispatch) return {};
  const { imports } = operatingRegion(s).distribution;
  return {
    ...visitingFleet(s),
    ...visitingEngines(s),
    ...Object.fromEntries(
      Object.values(s.vehicles)
        .filter(
          (v) =>
            /^dg-[0-9]+-[0-9]+-[0-9]+$/.test(v.id) &&
            imports.some((t) => v.id.startsWith('dg-' + t.number + '-')),
        )
        .map((v) => [v.id, importVehicle(v.id, v.model, v.brakeCab)]),
    ),
  };
}
export function validateRegion(s: GameState, base: GameState) {
  if (!s.region) return;
  const plan = s.region.district;
  if (
    !base.region ||
    !plan ||
    !Number.isInteger(plan.day) ||
    !Object.values(plan.reserve).every((x) => Number.isFinite(x) && x >= 0)
  )
    throw Error('Ungültiger Regionalbestand.');
  const ids = new Set<string>();
  for (const t of plan.trains) validateTrain(s, t, ids);
  validateCollection(s, base);
  validateRegionalLoads(s);
  validateLineEngines(s, base);
}
function validateTrain(
  s: GameState,
  t: import('../shared/district-freight').DistrictFreight['trains'][number],
  ids: Set<string>,
) {
  const d = operatingRegion(s).distribution;
  const service = d.imports.find((i) => i.number === t.number);
  if (
    !service ||
    service.engine !== t.engine ||
    service.path.length !== t.calls.length ||
    !t.calls.every((c, i) => c.station === service.path[i]) ||
    t.length > d.maxLength ||
    t.wagons.length > d.maxWagons
  )
    throw Error('Ungültiger Güterzug.');
  validateCars(s, t.wagons, ids);
  validateVisit(s, t);
}
function validateCars(
  s: GameState,
  wagons: import('../shared/district-freight').DistrictWagon[],
  ids: Set<string>,
) {
  for (const w of wagons) {
    const spec = cargoSpec(w.model, w.commodity);
    if (
      ids.has(w.id) ||
      !spec ||
      w.amount <= 0 ||
      w.amount > spec.amount ||
      !validTarget(s, w.destination) ||
      (w.vehicleId &&
        (w.vehicleId !== 'dg-' + w.id ||
          s.vehicles[w.vehicleId]?.model !== w.model))
    )
      throw Error('Ungültige Einfuhr.');
    ids.add(w.id);
  }
}
function validTarget(s: GameState, id?: string) {
  const { paths, stores } = operatingRegion(s).distribution;
  return !id || Object.hasOwn(paths, id) || stores.includes(id);
}

const trainTemplate = [
  {
    number: 0,
    engine: '',
    length: 0,
    calls: [{ station: '', name: '', time: 0 }],
    wagons: [
      {
        id: '',
        model: '',
        mark: '',
        amount: 0,
        commodity: '',
        length: 0,
        brakeCab: false,
      },
    ],
  },
];

function validateLineEngines(s: GameState, base: GameState) {
  const fleet = s.transfers.lineEngines;
  const planned = base.transfers.lineEngines?.engines;
  if (!fleet && !planned) return;
  if (
    !planned ||
    !fleet ||
    !Array.isArray(fleet.engines) ||
    !Array.isArray(fleet.jobs) ||
    planned.length !== fleet.engines.length ||
    planned.some(({ locomotiveId, home, stall }, i) => {
      const current = fleet.engines[i];
      return (
        !current ||
        current.locomotiveId !== locomotiveId ||
        current.stall !== stall ||
        current.home?.edgeId !== home.edgeId ||
        current.home.distance !== home.distance
      );
    })
  )
    throw Error('Ungültige Lokstände der Übergabeloks.');
  validateEngineJobs(s, fleet);
}

const enginePhases = [
  'leavingShed',
  'coupling',
  'brakeTest',
  'away',
  'home',
  'enteringShed',
];

function validateEngineJobs(
  s: GameState,
  fleet: NonNullable<GameState['transfers']['lineEngines']>,
) {
  const used = new Set<string>();
  const cars = new Set<string>();
  for (const job of fleet.jobs) {
    const engine = fleet.engines.find(
      (e) => e.locomotiveId === job.locomotiveId,
    );
    if (
      !engine ||
      used.has(job.locomotiveId) ||
      !Number.isFinite(job.until) ||
      !Array.isArray(job.wagonIds) ||
      !job.wagonIds.length ||
      new Set(job.wagonIds).size !== job.wagonIds.length ||
      job.wagonIds.some(
        (id) => s.vehicles[id]?.kind !== 'wagon' || cars.has(id),
      ) ||
      !enginePhases.includes(job.phase) ||
      (['enteringShed', 'leavingShed'].includes(job.phase) && !engine.stall)
    )
      throw Error('Ungültiger Dienst einer Übergabelok.');
    used.add(job.locomotiveId);
    for (const id of job.wagonIds) cars.add(id);
  }
}
