import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { testLevels } from '../../src/test-levels/levels';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placeAssembly } from '../../src/rendering/modular/assembly';
import type { PlacedPart } from '../../src/rendering/modular/assembly';
import { placedWorkerHouseParts } from '../../src/rendering/worker-house-model';
import { WORKER_HOUSE_SITES } from '../../src/rendering/worker-house-sites';
import {
  SETTLEMENT_FURNITURE,
  SETTLEMENT_HOUSES,
} from '../../src/rendering/settlement-layout';
import {
  trackWireSamples,
  wireRuns,
} from '../../src/rendering/wire-route-model';
import {
  wireCornerParts,
  wireTensionerParts,
} from '../../src/rendering/wire-route-parts';
import { wireBundles } from '../../src/rendering/wire-bundles';
import { wireBundleParts } from '../../src/rendering/wire-bundle-parts';
import { onSandPlanum } from '../../src/rendering/tracks/track3d/track3d-bed-height';
import { networkRailParts } from '../../src/rendering/tracks/track3d/track3d-network';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { STATION_PEOPLE } from '../../src/rendering/station-people-spec';
import type { StationPerson } from '../../src/rendering/station-people-spec';
import { placedStationPerson } from '../../src/rendering/station-people-model';
import { placedSeatedPerson } from '../../src/rendering/station-seated-model';

const world = createWorld();
const vertices = (parts: PlacedPart[]) =>
  assemblyFaces(parts).reduce((n, f) => n + f.points.length, 0);

function settlement() {
  const variants = [
    ...WORKER_HOUSE_SITES,
    ...SETTLEMENT_HOUSES,
    ...SETTLEMENT_FURNITURE,
  ].map((site) => site.variant);
  const cache = new Map<string, number>();
  return variants.reduce((total, variant) => {
    if (!cache.has(variant))
      cache.set(
        variant,
        gpuScope(() => vertices(placedWorkerHouseParts(variant))),
      );
    return total + cache.get(variant)!;
  }, 0);
}

function wires() {
  const runs = wireRuns(world.network);
  const bundles = wireBundles(runs, trackWireSamples(world.network), (p) =>
    onSandPlanum(world.network, p),
  );
  return vertices([
    ...bundles.flatMap((b, i) => wireBundleParts(b, i)),
    ...wireCornerParts(runs),
    ...runs.flatMap(wireTensionerParts),
  ]);
}

const rails = () =>
  vertices(
    placeAssembly({ id: 'rails', parts: networkRailParts(world.network) }, {}),
  );

function figures() {
  const kinds = Object.keys(STATION_PEOPLE) as StationPerson[];
  return Math.max(
    ...kinds.flatMap((kind) => [
      vertices(placedStationPerson(kind)),
      vertices(placedSeatedPerson(kind)),
    ]),
  );
}

function vehicles() {
  const most: Record<string, number> = {};
  const states = [world, ...testLevels().map((level) => level.build())];
  for (const v of states.flatMap((s) => Object.values(s.vehicles))) {
    const parts = vehicleEntry(v)?.parts;
    if (!parts) continue;
    const kind = vehicleKind(v)!;
    most[kind] = Math.max(most[kind] ?? 0, vertices(parts(v)));
  }
  return most;
}

const BUDGET = {
  settlement: 485_000,
  wires: 1_130_000,
  rails: 665_000,
  figure: 8_100,
};
const VEHICLE_BUDGET: Record<string, number> = {
  'compartment-coach': 49_500,
  express: 53_500,
  g10: 38_500,
  hrmz: 48_000,
  omk: 31_500,
  ommk: 41_000,
  pw: 44_000,
  pw3: 44_000,
  pw4: 44_000,
  pwpost: 38_500,
  sml: 29_000,
  'flat-wagon': 29_000,
  ssml: 35_000,
  gml: 35_000,
};

describe('Geometriebudget der Falkenried-Karte', () => {
  it('hält Ort, Drahtzüge, Schienen und Bahnsteigfiguren im Budget', () => {
    const used = {
      settlement: settlement(),
      wires: wires(),
      rails: rails(),
      figure: figures(),
    };
    for (const [group, limit] of Object.entries(BUDGET))
      expect(
        used[group as keyof typeof used],
        `${group}: ${used[group as keyof typeof used]} Eckpunkte`,
      ).toBeLessThanOrEqual(limit);
  });

  it(
    'hält jede Fahrzeugbauart mit eigenem Modell im Budget',
    { timeout: 120_000 },
    () => {
      const used = vehicles();
      expect(Object.keys(used).sort()).toEqual(
        Object.keys(VEHICLE_BUDGET).sort(),
      );
      for (const [kind, count] of Object.entries(used))
        expect(count, `${kind}: ${count} Eckpunkte`).toBeLessThanOrEqual(
          VEHICLE_BUDGET[kind],
        );
    },
  );
});
