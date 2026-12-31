import { placedXviiih } from '../../src/rendering/xviiih-model';
import { placedBay55 } from '../../src/rendering/bay55-model';
import { placedG34h } from '../../src/rendering/g34h-model';
import { placedDii } from '../../src/rendering/dii-model';
import { DII } from '../../src/shared/dii-geometry';
import { placedP35n } from '../../src/rendering/p35n-model';
import { placedGt44 } from '../../src/rendering/gt44-model';
import { GT44 } from '../../src/shared/gt44-geometry';
import { earlyKeys, earlyTypes } from '../../src/shared/g12-family';
import { earlyParts } from '../../src/rendering/g12-drawing';
import {
  placedG12Parts,
  placedG12MovingParts,
} from '../../src/rendering/g12-model';
import { roadDucts, wireRoadCover } from '../../src/rendering/wire-road-ducts';
import { glowArrays } from '../../src/rendering/gpu/gpu-light-glows';
import {
  FIELD_FLOATS,
  fieldSize,
} from '../../src/rendering/lights/light-field';
import { WINDOW_LIGHT } from '../../src/rendering/lights/light-sources';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { edgeLength } from '../../src/simulation/track-markers';
import { testLevels } from '../../src/test-levels/levels';
import type { GpuFace } from '../../src/rendering/gpu/gpu-faces';
import { gpuScope } from '../../src/rendering/gpu/gpu-routing';
import { tileFaces } from '../../src/rendering/gpu/gpu-tiles';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { placeAssembly } from '../../src/rendering/modular/assembly';
import type { PlacedPart } from '../../src/rendering/modular/assembly';
import { placedWorkerHouseParts } from '../../src/rendering/worker-house-model';
import { WORKER_HOUSE_SITES } from '../../src/levels/falkenried/worker-sites';
import { scenery } from '../../src/levels/falkenried/scenery';
import { denseForest } from '../helpers/dense-forest';
import { townSettlementHouse } from '../../src/rendering/town-house-settlement';
import {
  SETTLEMENT_FURNITURE,
  SETTLEMENT_HOUSES,
  settlement as district,
  SETTLEMENT_TREES,
} from '../helpers/falkenried-settlement';
import { cameraBounds } from '../../src/rendering/camera-bounds';
import { CANOPY, CANOPY_CELL } from '../../src/rendering/three/tree-cards';
import { vegetationExclusions } from '../../src/rendering/vegetation-exclusions';
import { expandForests } from '../../src/rendering/vegetation-forest';
import {
  planVegetation,
  vegetationArea,
} from '../../src/rendering/vegetation-layout';
import {
  CANOPY_STRIDE,
  canopySites,
  splitShadowTrees,
} from '../../src/rendering/vegetation-shadows';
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
import { networkRailParts } from '../../src/rendering/tracks/track3d/track3d-network';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { STATION_PEOPLE } from '../../src/rendering/station-people-spec';
import type { StationPerson } from '../../src/rendering/station-people-spec';
import { placedStationPerson } from '../../src/rendering/station-people-model';
import { placedSeatedPerson } from '../../src/rendering/station-seated-model';
import { placedT3MovingParts } from '../../src/rendering/t3-moving-parts';
import { placedT11MovingParts } from '../../src/rendering/t11-moving-parts';
import {
  placedG10lParts,
  placedG10lMovingParts,
} from '../../src/rendering/g10l-model';
import { placedG81MovingParts } from '../../src/rendering/g81-moving-parts';
import { placedP8MovingParts } from '../../src/rendering/p8-moving-parts';
import { T11_REST } from '../../src/rendering/t11-motion';
import { G81_REST } from '../../src/rendering/g81-motion';
import { P8_REST } from '../../src/rendering/p8-motion';
import {
  POSE_FLOATS,
  restPose,
  writePose,
} from '../../src/rendering/modular/shape-pose';

import {
  GLOBAL_BUDGET,
  PUFF_FLOATS,
} from '../../src/rendering/steam/steam-field';
import { RECIPES } from '../../src/rendering/steam/steam-puffs';
import {
  LOCO_BUDGET,
  MAX_BEAT_RATE,
  RATES,
} from '../../src/rendering/steam/steam-rules';

const world = createWorld();
const vertices = (parts: PlacedPart[]) =>
  assemblyFaces(parts).reduce((n, f) => n + f.points.length, 0);

function settlement() {
  const variants = [
    ...WORKER_HOUSE_SITES,
    ...SETTLEMENT_HOUSES.filter(
      (site) => !district.urban || !townSettlementHouse(site, district.urban),
    ),
    ...SETTLEMENT_FURNITURE,
  ].map((site) => site.variant);
  const cache = new Map<string, number>();
  const total = variants.reduce((sum, variant) => {
    if (!cache.has(variant))
      cache.set(
        variant,
        gpuScope(() => vertices(placedWorkerHouseParts(variant))),
      );
    return sum + cache.get(variant)!;
  }, 0);
  return { total, sites: variants.length, variants: cache };
}

function wireParts() {
  const runs = wireRuns(world.network);
  const bundles = roadDucts(
    wireBundles(runs, trackWireSamples(world.network)),
    wireRoadCover(world.network),
  );
  return [
    ...bundles.flatMap((b, i) => wireBundleParts(b, i)),
    ...wireCornerParts(runs, world.network),
    ...runs.flatMap(wireTensionerParts),
  ];
}
const wires = () => vertices(wireParts());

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

type VehicleUse = { vertices: number; length: number; engine: boolean };

function vehicles() {
  const most: Record<string, VehicleUse> = {};
  const states = [world, ...testLevels().map((level) => level.build())];
  for (const v of states.flatMap((s) => Object.values(s.vehicles))) {
    const parts = vehicleEntry(v)?.parts;
    if (!parts) continue;
    const kind = vehicleKind(v)!,
      count = vertices(parts(v));
    if (count > (most[kind]?.vertices ?? -1))
      most[kind] = {
        vertices: count,
        length: v.length,
        engine: v.kind === 'locomotive',
      };
  }
  return most;
}

const LOCO_PER_METRE = 5_300;
const CAR_BASE = 26_000;
const CAR_PER_METRE = 2_000;
const FLEET_PER_METRE = 3_600;
const vehicleBudget = ({ length, engine }: VehicleUse) =>
  engine ? LOCO_PER_METRE * length : CAR_BASE + CAR_PER_METRE * length;

const MAP_BUDGET = {
  buildingVariant: 60_000,
  settlementSite: 6_000,
  wiresPerMetre: 60,
  railsPerMetre: 70,
  figure: 8_100,
};

const wireLength = () =>
  wireRuns(world.network).reduce((n, run) => n + run.length, 0);
const trackLength = () =>
  Object.keys(world.network.edges).reduce(
    (n, id) => n + edgeLength(world.network, id),
    0,
  );

describe('Geometriebudget der Falkenried-Karte', () => {
  it('hält die D II im Lokbudget', () => {
    expect(vertices(placedDii())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: DII.length, engine: true }),
    );
  });
  it('hält die XVIII H mit vierachsigem Tender im Lokbudget', () => {
    expect(vertices(placedXviiih())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: 22.15, engine: true }),
    );
  });
  it('hält die G 5/5 mit vierachsigem Tender im Lokbudget', () => {
    expect(vertices(placedBay55())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: 19.34, engine: true }),
    );
  });
  it('hält die G 3/4 H mit dreiachsigem Tender im Lokbudget', () => {
    expect(vertices(placedG34h())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: 17.5, engine: true }),
    );
  });
  it('hält die P 3/5 N mit vierachsigem Tender im Lokbudget', () => {
    expect(vertices(placedP35n())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: 18.524, engine: true }),
    );
  });
  it('hält die Gt 2×4/4 mit beiden Triebwerken im Lokbudget', () => {
    expect(vertices(placedGt44())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: GT44.length, engine: true }),
    );
  });
  it('hält die G 10 einschließlich Tender im Lokbudget je Meter', () => {
    const g10 = locomotiveClasses.find((c) => c.key === 'g10')!;
    expect(vertices(placedG10lParts())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: g10.length, engine: true }),
    );
  });
  it.each(earlyKeys)('hält %s samt vierachsigem Tender im Lokbudget', (key) => {
    expect(vertices(earlyParts(key)())).toBeLessThanOrEqual(
      vehicleBudget({
        vertices: 0,
        length: earlyTypes[key].length,
        engine: true,
      }),
    );
  });
  it('hält die G 12 einschließlich Tender im Lokbudget je Meter', () => {
    const g12 = locomotiveClasses.find((c) => c.key === 'g12')!;
    expect(vertices(placedG12Parts())).toBeLessThanOrEqual(
      vehicleBudget({ vertices: 0, length: g12.length, engine: true }),
    );
  });

  it('hält Ortsbauten im Budget je Gebäude und je Standort', () => {
    const { total, sites, variants } = settlement();
    expect(sites).toBeGreaterThan(0);
    for (const [variant, count] of variants)
      expect(count, `${variant}: ${count} Eckpunkte`).toBeLessThanOrEqual(
        MAP_BUDGET.buildingVariant,
      );
    expect(total / sites, `${total} Eckpunkte`).toBeLessThanOrEqual(
      MAP_BUDGET.settlementSite,
    );
  });

  it('hält Drahtzüge, Schienen und Bahnsteigfiguren im Budget je Meter', () => {
    const used = wires() / wireLength(),
      track = rails() / trackLength();
    expect(used, `${used} Eckpunkte je Meter Drahtzug`).toBeLessThanOrEqual(
      MAP_BUDGET.wiresPerMetre,
    );
    expect(track, `${track} Eckpunkte je Meter Gleis`).toBeLessThanOrEqual(
      MAP_BUDGET.railsPerMetre,
    );
    expect(figures()).toBeLessThanOrEqual(MAP_BUDGET.figure);
  });

  it(
    'hält jede Fahrzeugbauart im Budget nach Fahrzeugart und Länge',
    { timeout: 180_000 },
    () => {
      const used = Object.entries(vehicles());
      expect(used.some(([, use]) => use.engine)).toBe(true);
      expect(used.some(([, use]) => !use.engine)).toBe(true);
      for (const [kind, use] of used)
        expect(
          use.vertices,
          `${kind}: ${use.vertices} Eckpunkte bei ${use.length} m`,
        ).toBeLessThanOrEqual(vehicleBudget(use));
      const sum = (key: 'vertices' | 'length') =>
        used.reduce((n, [, use]) => n + use[key], 0);
      expect(sum('vertices') / sum('length')).toBeLessThanOrEqual(
        FLEET_PER_METRE,
      );
    },
  );
});

const GEARS: Record<string, (rotation: number) => PlacedPart[]> = {
  g10l: (rotation) =>
    placedG10lMovingParts(
      0,
      {
        rotation,
        sand: Math.sin(rotation) ** 2,
        water: Math.sin(rotation) ** 2,
      },
      'model',
    ),
  g12: (rotation) =>
    placedG12MovingParts(
      0,
      {
        rotation,
        sand: Math.sin(rotation) ** 2,
        water: Math.sin(rotation) ** 2,
      },
      'model',
    ),
  t3: (rotation) => placedT3MovingParts(0, rotation),
  t11: (rotation) => placedT11MovingParts(0, { ...T11_REST, rotation }, false),
  g81: (rotation) =>
    placedG81MovingParts(0, { ...G81_REST, rotation }, 'model'),
  p8: (rotation) => placedP8MovingParts(0, { ...P8_REST, rotation }, 'model'),
};
const BONE_BUDGET: Record<string, number> = {
  g10l: 100,
  g12: 100,
  t3: 60,
  t11: 160,
  g81: 480,
  p8: 1000,
};

function revolution(gear: (rotation: number) => PlacedPart[]) {
  const rest = restPose(gear(0)),
    bounds = new Float32Array(4),
    results: string[] = [];
  let out = new Float32Array(rest.bones * POSE_FLOATS);
  for (let degree = 6; degree < 360; degree += 6) {
    const result = writePose(rest, gear((degree * Math.PI) / 180), out, bounds);
    if (result === 'regroup') out = new Float32Array(rest.bones * POSE_FLOATS);
    results.push(result);
  }
  return { rest, results };
}

describe('Gelenkbudget der Lokomotivtriebwerke', () => {
  it('bewegt jedes Triebwerk über wenige Matrizen ohne Neuaufbau', () => {
    for (const [name, gear] of Object.entries(GEARS)) {
      const { rest, results } = revolution(gear);
      expect(
        results.filter((r) => r === 'rebuild'),
        name,
      ).toHaveLength(0);
      expect(
        results.filter((r) => r === 'regroup').length,
        name,
      ).toBeLessThanOrEqual(1);
      expect(rest.bones, `${name}: ${rest.bones} Gelenke`).toBeLessThanOrEqual(
        BONE_BUDGET[name],
      );
      expect(rest.shapes.length, name).toBeGreaterThan(rest.bones * 4);
    }
  });
});

function tiles(parts: PlacedPart[]) {
  const faces = assemblyFaces(parts) as GpuFace[],
    sizes = tileFaces(faces).map((tile) => tile.length);
  return { count: sizes.length, largest: Math.max(...sizes) / faces.length };
}

const TILE_BUDGET = { rails: 36, wires: 24 };

describe('Kachelbudget der kartenweiten Modelle', () => {
  it('teilt Schienen und Drahtzüge in wenige, einzeln ausblendbare Kacheln', () => {
    const used = {
      rails: tiles(
        placeAssembly(
          { id: 'rails', parts: networkRailParts(world.network) },
          {},
        ),
      ),
      wires: tiles(wireParts()),
    };
    for (const [group, { count, largest }] of Object.entries(used)) {
      expect(count, `${group}: ${count} Kacheln`).toBeGreaterThan(8);
      expect(count, `${group}: ${count} Kacheln`).toBeLessThanOrEqual(
        TILE_BUDGET[group as keyof typeof used],
      );
      expect(largest, `${group}: größte Kachel`).toBeLessThan(0.35);
    }
  });
});

const SHADOW_TREE_BUDGET = { trees: 310, templates: 36, canopy: 8000 };

describe('Schattenbudget der Bäume', () => {
  it('hält die gesamte Falkenrieder Vegetation inklusive Hecken und Waldstreifen im Schattenbudget', () => {
    const planned = planVegetation(
      world.seed,
      vegetationArea(cameraBounds(world.network)),
      vegetationExclusions(world.network),
    );
    const { single, woodland } = splitShadowTrees(expandForests(planned));
    const canopy =
      canopySites(planned).length / CANOPY_STRIDE +
      (scenery.forestBelts?.length ?? 0);
    const trees = [...single, ...district.trees];
    const layers = CANOPY.levels.length;
    const cells = new Map<string, number>();
    for (const { x, y } of trees) {
      const cell = [
        Math.floor(x / CANOPY_CELL),
        Math.floor(y / CANOPY_CELL),
      ].join(',');
      cells.set(cell, (cells.get(cell) ?? 0) + 1);
    }
    expect(Math.max(...cells.values())).toBeLessThanOrEqual(
      SHADOW_TREE_BUDGET.trees,
    );
    expect(woodland.length).toBeGreaterThan(0);
    expect(canopy).toBeLessThanOrEqual(SHADOW_TREE_BUDGET.canopy);
    expect(
      new Set(trees.map((t) => t.kind + ':' + (t.pose % 4))).size,
    ).toBeLessThanOrEqual(SHADOW_TREE_BUDGET.templates);
    expect(trees.length + layers * canopy).toBeLessThanOrEqual(
      SHADOW_TREE_BUDGET.trees + layers * SHADOW_TREE_BUDGET.canopy,
    );
  });
  it('lässt nur Einzelbäume werfen und den Wald als Kronendach', () => {
    const planned = denseForest(world.seed),
      { single, woodland } = splitShadowTrees(expandForests(planned)),
      templates = new Set(
        single.map((tree) => `${tree.kind}:${tree.pose % 4}`),
      ),
      canopy = canopySites(planned).length / CANOPY_STRIDE,
      used = {
        trees: single.length + SETTLEMENT_TREES.length,
        templates: templates.size,
        canopy,
      };
    for (const [group, count] of Object.entries(used))
      expect(count, `${group}: ${count}`).toBeLessThanOrEqual(
        SHADOW_TREE_BUDGET[group as keyof typeof used],
      );
    expect(used.trees).toBeGreaterThan(100);
    expect(woodland.length / used.trees).toBeGreaterThan(800);
    expect(canopy * CANOPY.levels.length * 4).toBeLessThan(450000);
  });
});

describe('Partikelbudget für Dampf und Rauch', () => {
  it('deckt die Dauerlast einer arbeitenden Lok und zehn Loks zugleich', () => {
    const life = (kind: keyof typeof RECIPES) => RECIPES[kind].life[1],
      working =
        MAX_BEAT_RATE * (2 * life('steam') + life('smoke')) +
        2 * RATES.drain * life('drain'),
      standing =
        RATES.idle * life('idle') +
        RATES.valve * life('valve') +
        RATES.firing * life('firing');
    expect(working).toBeLessThanOrEqual(LOCO_BUDGET);
    expect(standing).toBeLessThan(LOCO_BUDGET / 2);
    expect(LOCO_BUDGET).toBeLessThanOrEqual(200);
    expect(GLOBAL_BUDGET).toBeGreaterThanOrEqual(10 * LOCO_BUDGET);
    expect(GLOBAL_BUDGET * PUFF_FLOATS * 4).toBeLessThanOrEqual(160 * 1024);
  });
});

describe('Lichtbudget der Nacht', () => {
  it('hält Lichtfeld und Lampenschein unabhängig von der Lampenzahl klein', () => {
    const texels = fieldSize(2) ** 2,
      lamps = Array.from({ length: 200 }, (_, i) => ({
        x: i,
        y: 0,
        z: 3.5,
        tone: 'gas' as const,
      })),
      glow = glowArrays(lamps);
    expect(texels * 2 * 8).toBeLessThanOrEqual(16 * 1024 * 1024);
    expect(fieldSize(1) ** 2 * 2 * 8).toBeLessThanOrEqual(4 * 1024 * 1024);
    expect(FIELD_FLOATS * 4 * 6000).toBeLessThan(512 * 1024);
    expect(glow.position.length / 3).toBe(lamps.length * 4);
    expect(glow.index.length / 3).toBe(lamps.length * 2);
    expect(WINDOW_LIGHT.minArea).toBeGreaterThanOrEqual(0.15);
  });
});
