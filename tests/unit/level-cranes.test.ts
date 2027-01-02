import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import {
  coalCraneSites,
  connectedCoalCrane,
  coalDeliveryZone,
} from '../../src/simulation/coal-sites';
import { craneStops, waterCraneSites } from '../../src/simulation/water-cranes';
import { coalCraneGoal } from '../../src/simulation/coal-crane-goal';
import { waterCraneGoal } from '../../src/simulation/water-crane-goal';
import { serviceStepFor } from '../../src/simulation/service-sites';
import { serviceProgress } from '../../src/simulation/shunting-service';
import { storeState } from '../../src/simulation/economy-state';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  availableCoal,
  refillCoalService,
} from '../../src/simulation/coal-service';
import { validateCoalService } from '../../src/persistence/save-coal-service';
import { coalingHit } from '../../src/rendering/world-view-coal-pointer';
import { craneHit } from '../../src/rendering/world-view-crane-pointer';
import { liftPoint } from '../../src/rendering/track-projection';
import { coalCraneFrame } from '../../src/rendering/coal-crane-state';
import { coalBunkerParts } from '../../src/rendering/coal-bunker-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { point, transform } from '../../src/rendering/modular/assembly';
import { nearest } from '../../src/simulation/geometry';
import { level as delivery } from '../../src/test-levels/levels/westhafen-kohleanlieferung';
import { inZone } from '../../src/simulation/cargo';
import { craneFrame } from '../../src/rendering/water-crane-state';
import { mapYards } from '../../src/rendering/terrain/map-yards';
import { validateSave } from '../../src/persistence/save';

it.each([
  ['kleinwalde', 0, 0],
  ['falkenried', 1, 1],
  ['westhafen', 1, 2],
] as const)(
  'liest die örtlichen Versorgungsstände in %s',
  (id, coal, water) => {
    const s = startStation(id, false),
      n = s.network;
    expect(coalCraneSites(n)).toHaveLength(coal);
    expect(waterCraneSites(n)).toHaveLength(water);
    for (const site of coalCraneSites(n)) {
      expect(storeState(s, site.store, 'Kohle')).toBeTruthy();
      expect(coalingHit(n, liftPoint(site.ground, site.z))?.id).toBe(site.id);
    }
    for (const site of waterCraneSites(n)) {
      expect(craneHit(s, liftPoint(site.ground, site.z), 16)?.id).toBe(site.id);
      if (site.secondEdgeId)
        expect(craneStops(n, site).map((p) => p.edgeId)).toEqual([
          site.edgeId,
          site.secondEdgeId,
        ]);
    }
    expect(waterCraneSites(validateSave(s).network)).toEqual(
      waterCraneSites(n),
    );
  },
  30000,
);

it('hält in Westhafen das Kohlegleis neben dem Bansen für offene Wagen frei', () => {
  const s = delivery.build();
  const n = s.network;
  const site = connectedCoalCrane(s, 'hafen-t16')!;
  const order = s.orders.find((o) => o.vehicleId === 'wagen-02')!;
  expect(order).toMatchObject({
    operation: 'unload',
    commodity: 'Kohle',
    to: 'bw',
  });
  expect(s.vehicles[order.vehicleId].load).toBeGreaterThan(0);
  expect(inZone(s, order)).toBe(true);
  const { frame } = coalCraneFrame(s, site);
  const parts = coalBunkerParts(frame, 1, site.bunkerOffset);
  const origin = point(site.ground.x, site.ground.y, site.z);
  const world = (x: number, y: number) =>
    transform(point(x, y), origin, site.restAngle);
  for (const id of ['bansen', 'coal-stock', 'loading-stage']) {
    const faces = assemblyFaces(parts.filter((p) => p.id === id));
    const rear = faces
      .flatMap((f) => f.points)
      .reduce((a, b) => (a.y < b.y ? a : b));
    const p = world(rear.x, rear.y);
    expect(nearest(n.edges.coal.geometry, p).separation, id).toBeGreaterThan(
      2.4,
    );
    expect(coalingHit(n, liftPoint(p, site.z))?.id).toBe(site.id);
  }
  expect(coalingHit(n, liftPoint(world(-5.5, -6.4), site.z))).toBeNull();
});

function extra(
  run: (s: ReturnType<typeof startStation>) => void,
  shared = false,
) {
  const s = startStation('falkenried', false),
    level = levelData('falkenried');
  const { map, sites, loading } = level;
  const c = s.consists[0];
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = 100;
  const stock = sites.find((i) => i.id === 'bw')!;
  const shed = s.network.edges.shed;
  s.network = {
    ...s.network,
    edges: {
      ...s.network.edges,
      shed: { ...shed, geometry: { ...shed.geometry, profile: [[0, 6]] } },
    },
  };
  try {
    level.map = {
      ...map,
      cranes: [
        ...(map.cranes ?? []),
        {
          kind: 'water',
          id: 'tap',
          label: 'Wasserkran Süd',
          track: 'shed',
          offset: 75,
          fromEnd: true,
        },
        {
          kind: 'coal',
          id: 'south',
          store: shared ? 'bw' : 'saw',
          track: 'shed',
          offset: 64,
          fromEnd: true,
          label: 'Bekohlung Süd',
        },
      ],
    };
    if (!shared) {
      level.sites = sites.map((i) =>
        i.id === 'saw'
          ? {
              ...stock,
              id: 'saw',
              stores: stock.stores.map((store) => ({ ...store, capacity: 10 })),
            }
          : i,
      );
      s.economy.industries.find((i) => i.id === 'saw')!.stores =
        structuredClone(
          s.economy.industries.find((i) => i.id === 'bw')!.stores,
        );
    }
    run(s);
  } finally {
    Object.assign(level, { map, sites, loading });
  }
}
it('verbindet die Lok nur mit dem zweiten Wasserkran auf demselben Gleis', () =>
  extra((s) => {
    const n = s.network,
      c = s.consists[0],
      id = c.vehicleIds[0];
    const [first, second] = waterCraneSites(n);
    expect(second.z).toBe(6);
    expect(craneHit(s, liftPoint(second.ground, 6), 16)?.id).toBe('tap');
    s.vehicles[id].water = 1000;
    s.interlockingMode = 'automatic';
    s.paused = false;
    applyCommand(s, {
      type: 'driveToWaterCrane',
      vehicleId: id,
      craneId: 'tap',
    });
    for (let i = 0; i < 2000 && !c.service; i++) tick(s);
    expect(c.service?.kind).toBe('water');
    expect(waterCraneGoal(s, id, 'tap')).toBeNull();
    expect(craneFrame(s, second).phase).toBe('swing');
    expect(craneFrame(s, first).phase).toBe('rest');
    delete c.service;
    c.stopReason = 'destination';
    expect(
      serviceProgress(s, c, false, serviceStepFor(n, 'water', 'depot')!),
    ).toBe('interrupted');
    expect(
      serviceProgress(s, c, false, serviceStepFor(n, 'water', 'tap')!),
    ).toBe('done');
  }, true));
it('nutzt den angeklickten Kran, dessen Vorrat, Kapazität und Lieferzone', () =>
  extra((s) => {
    const n = s.network,
      c = s.consists[0],
      id = c.vehicleIds[0];
    const [, site] = coalCraneSites(n);
    expect(coalingHit(n, liftPoint(site.ground, 6))?.id).toBe('south');
    expect(mapYards(n).spots.filter((p) => p.kind === 'coal')).toHaveLength(2);
    expect(serviceStepFor(n, 'coal', 'south')?.label).toBe('Bekohlung Süd');
    const level = levelData('falkenried'),
      zone = coalDeliveryZone(n);
    level.loading = {
      ...level.loading,
      coal: {
        ...level.loading.coal!,
        bounds: { kind: 'crane', crane: 'south' },
      },
    };
    expect(coalDeliveryZone(n).low).not.toBeCloseTo(zone.low);
    const store = storeState(s, 'saw', 'Kohle')!,
      original = storeState(s, 'bw', 'Kohle')!;
    original.amount = 0;
    store.amount = 5;
    expect(coalCraneFrame(s, site).fill).toBe(0.5);
    s.vehicles[id].fuel = 1000;
    c.head = coalCraneGoal(s, id, 'south')!.distance;
    expect(connectedCoalCrane(s, id)?.id).toBe('south');
    applyCommand(s, { type: 'service', kind: 'coal', consistId: c.id });
    expect(c.service?.coal?.amount).toBeGreaterThan(0);
    refillCoalService(s, c, 22);
    c.service!.remaining -= 22;
    expect(() => validateCoalService(s, c)).not.toThrow();
    expect(store.amount).toBeCloseTo(4.75);
    expect(original.amount).toBe(0);
  }));
it('plant den Rest aus einem gemeinsamen Bansen nur einmal ein', () =>
  extra((s) => {
    const n = s.network,
      c = s.consists[0],
      id = c.vehicleIds[0];
    const second = structuredClone(c);
    second.id = 'second';
    second.vehicleIds = ['second'];
    s.vehicles.second = { ...s.vehicles[id], id: 'second', fuel: 1000 };
    s.vehicles[id].fuel = 1000;
    c.head = coalCraneGoal(s, id, 'bw')!.distance;
    s.consists.push(second);
    second.head = coalCraneGoal(s, 'second', 'south')!.distance;
    storeState(s, 'bw', 'Kohle')!.amount = 0.1;
    applyCommand(s, { type: 'service', kind: 'coal', consistId: c.id });
    expect(c.service?.coal?.amount).toBeCloseTo(100);
    expect(availableCoal(s, coalCraneSites(n)[1])).toBe(0);
    applyCommand(s, { type: 'service', kind: 'coal', consistId: second.id });
    expect(second.service).toBeUndefined();
    expect(() => validateCoalService(s, c)).not.toThrow();
  }, true));
