import {
  serviceLocomotive,
  serviceLines,
} from '../../src/simulation/train-services';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { describe, it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { vehiclePoses, occupancy } from '../../src/simulation/track';
import { nearestCoalAnchor } from '../../src/shared/coal-service-anchors';
import {
  coalCraneSites,
  coalCraneConnection,
  COAL_CRANE_REACH,
} from '../../src/simulation/coal-sites';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { coalOptions } from '../../src/simulation/coal-crane-goal';
import { stock } from '../../src/simulation/economy-state';
import {
  locomotiveClass,
  supplyCapacity,
} from '../../src/simulation/locomotive-classes';
import { locomotiveVehicle } from '../../src/simulation/locomotive-vehicle';
import { level as westhafen } from '../../src/test-levels/levels/westhafen-bekohlung';

describe('Bekohlung am Behandlungsgleis in Westhafen', () => {
  it('erreicht mittige Kohlekästen aus beiden Richtungen und wahrt die Auslegergrenze', () => {
    const s = westhafen.build();
    const v = s.vehicles['hafen-t16'];
    const [site] = coalCraneSites(s.network);
    for (const model of [
      v.model,
      'Preußische G 12.1',
      'Sächsische XIII H (1917)',
    ]) {
      const spec = locomotiveClass(model)!;
      const engine = locomotiveVehicle(spec, v.id, spec.number);
      const options = coalOptions(s, engine, site);
      expect(options, model).toHaveLength(4);
    }
    const outside = {
      ...site,
      ground: { x: site.ground.x, y: site.ground.y + 0.001 },
    };
    expect(coalOptions(s, v, outside)).toHaveLength(0);
  });

  it('fährt die T 16.1 an den Kran und bucht die gelieferte Kohle vom Bansen ab', () => {
    const s = westhafen.build();
    const v = s.vehicles['hafen-t16'];
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    const [site] = coalCraneSites(s.network);
    const before = stock(s, site.store, 'Kohle');
    s.paused = false;
    applyCommand(s, {
      type: 'driveToCoalCrane',
      vehicleId: v.id,
      craneId: site.id,
    });
    expect(c.journey?.service).toBe('coal');
    for (let i = 0; i < 2000 && !c.service; i++) tick(s);
    expect(c.service?.kind).toBe('coal');
    expect(coalCraneConnection(s, v.id, site)).not.toBeNull();
    const amount = c.service!.coal!.amount;
    expect(amount).toBeGreaterThanOrEqual(200);
    for (let i = 0; i < 1500 && c.service; i++) tick(s);
    expect(c.service).toBeUndefined();
    expect(v.fuel).toBeCloseTo(supplyCapacity(v).fuel);
    expect(stock(s, site.store, 'Kohle')).toBeCloseTo(before - amount / 1000);
  }, 30000);
});

function nearCrane(direction: 1 | -1, facing: 1 | -1) {
  const s = createWorld(),
    c = s.consists[0],
    v = s.vehicles['lok-01'];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'shed', direction }];
  c.head =
    direction === 1
      ? s.network.edges.shed.geometry.length - 110 + v.length / 2
      : 20 + v.length / 2;
  v.facing = facing;
  v.fuel = 1000;
  return s;
}
function command(s: GameState) {
  applyCommand(s, {
    type: 'driveToCoalCrane',
    vehicleId: 'lok-01',
    craneId: 'bw',
  });
}
function arrive(s: GameState) {
  const ids = Object.keys(s.vehicles).sort();
  let previous = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
  for (
    let i = 0;
    i < 10000 &&
    (s.consists[0].journey ||
      s.consists[0].reverseGoal ||
      s.consists[0].target !== null);
    i++
  ) {
    const speed = s.consists[0].speed;
    tick(s);
    const next = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
    expect(
      Math.hypot(next.x - previous.x, next.y - previous.y),
    ).toBeLessThanOrEqual(Math.max(speed, s.consists[0].speed) * 0.05 + 0.001);
    previous = next;
  }
  expect(s.consists[0].target).toBeNull();
  expect(s.consists[0].journey).toBeUndefined();
  expect(Object.keys(s.vehicles).sort()).toEqual(ids);
  const positions = occupancy(s).filter((o) => o.edgeId === 'shed');
  expect(positions).toHaveLength(1);
}
function assertAligned(s: GameState) {
  const site = coalCraneSites(s.network).find((site) => site.id === 'bw')!;
  const pose = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
  const anchor = nearestCoalAnchor(
    s.vehicles['lok-01'].model,
    pose,
    site.ground,
  )!;
  expect(
    Math.hypot(
      anchor.position.x - site.ground.x,
      anchor.position.y - site.ground.y,
    ),
  ).toBeCloseTo(COAL_CRANE_REACH, 7);
  expect(coalCraneConnection(s, 'lok-01', site)).not.toBeNull();
  expect(s.consists[0].service?.kind).toBe('coal');
  expect(
    s.reservations.filter((r) => r.consistId === s.consists[0].id),
  ).toHaveLength(0);
}
describe('präzise Anfahrt zum Bw-Bekohlungskran', () => {
  it.each([
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const)(
    'trifft bei Anfahrt %s und Fahrzeugausrichtung %s die Kohleöffnung ohne Positionssprünge',
    (direction, facing) => {
      const s = nearCrane(direction, facing);
      command(s);
      arrive(s);
      assertAligned(s);
      expect(validateSave(s)).toEqual(s);
      applyCommand(s, {
        type: 'service',
        consistId: s.consists[0].id,
        kind: 'coal',
      });
      expect(s.consists[0].service?.kind).toBe('coal');
      expect(validateSave(s)).toEqual(s);
    },
  );
  it('wendet auf dem Weg aus dem Bahnhof dieselben Signalsperren an und behält das genaue Ziel', () => {
    const s = createWorld();
    s.interlockingMode = 'automatic';
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
    command(s);
    const target = () =>
      (s.consists[0].journey?.final ?? s.consists[0].journey)?.edgeId;
    expect(target()).toBe('shed');
    for (let i = 0; i < 8000 && s.consists[0].target !== null; i++) tick(s);
    expect(target()).toBe('shed');
    expect(s.consists[0].speed).toBe(0);
    expect(
      coalCraneConnection(s, 'lok-01', coalCraneSites(s.network)[0]),
    ).toBeNull();
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
    for (let i = 0; i < 10; i++) tick(s);
    arrive(s);
    assertAligned(s);
  });
  it('setzt eine gespeicherte Anfahrt deterministisch bis zum selben Füllanker fort', () => {
    const s = nearCrane(1, -1);
    command(s);
    for (let i = 0; i < 100; i++) tick(s);
    const loaded = validateSave(s);
    for (let i = 0; i < 1000; i++) {
      tick(s);
      tick(loaded);
    }
    expect(loaded).toEqual(s);
    assertAligned(s);
  });
  it('erzeugt am erreichten Kran keinen neuen Fahrweg und kann einen wartenden Auftrag beenden', () => {
    const s = nearCrane(1, 1);
    command(s);
    arrive(s);
    delete s.consists[0].service;
    const before = vehiclePoses(s);
    s.consists[0].journey = { edgeId: 'g1', distance: 100 };
    command(s);
    expect(vehiclePoses(s)).toEqual(before);
    expect(s.consists[0].journey).toBeUndefined();
    expect(s.events.at(-1)?.message).toContain('begonnen');
  });
  it('weist Wagen, unbekannte Anker, Zugfahrt und laufende Dienste ohne Zustandsänderung zurück', () => {
    for (const mode of ['wagon', 'unknown', 'train', 'service'] as const) {
      const s = nearCrane(1, 1),
        c = s.consists[0];
      if (mode === 'wagon') {
        c.vehicleIds.push(...s.consists[1].vehicleIds);
        s.consists.splice(1, 1);
      }
      if (mode === 'unknown') s.vehicles['lok-01'].model = 'Unbekannt';
      if (mode === 'train') c.movementMode = 'train';
      if (mode === 'service') c.service = { kind: 'coal', remaining: 20 };
      const before = structuredClone(s);
      command(s);
      expect(s.consists).toEqual(before.consists);
      expect(s.network).toEqual(before.network);
      expect(s.reservations).toEqual(before.reservations);
      expect(s.events.at(-1)?.kind).toBe('warning');
    }
  });
});

describe('T11 und G8.1 am Bw-Bekohlungskran', () => {
  it.each([
    ['passenger', 1, 1],
    ['passenger', -1, -1],
    ['freight', 1, -1],
    ['freight', -1, 1],
  ] as const)(
    'richtet %s bei Anfahrt %s und Lage %s am eigenen Füllanker aus',
    (type, direction, facing) => {
      const s = nearCrane(direction, facing),
        c = s.consists[0];
      const v = serviceLocomotive(s.vehicles, serviceLines[type]);
      delete s.vehicles['lok-01'];
      s.vehicles[v.id] = v;
      c.vehicleIds = [v.id];
      v.facing = facing;
      v.fuel = 1000;
      c.head =
        direction === 1
          ? s.network.edges.shed.geometry.length - 120 + v.length / 2
          : 15 + v.length / 2;
      applyCommand(s, {
        type: 'driveToCoalCrane',
        vehicleId: v.id,
        craneId: 'bw',
      });
      for (let i = 0; i < 6000 && (c.journey || c.target !== null); i++)
        tick(s);
      expect(c.journey).toBeUndefined();
      expect(c.target).toBeNull();
      const site = coalCraneSites(s.network)[0];
      expect(coalCraneConnection(s, v.id, site)).not.toBeNull();
      expect(c.service?.kind).toBe('coal');
      const parts = Object.fromEntries(
        vehiclePartPoses(s, v.id).map((p) => [p.partId, p]),
      );
      const pose = vehiclePoses(s).find((p) => p.id === v.id)!;
      const anchor = nearestCoalAnchor(v.model, pose, site.ground, parts)!;
      expect(anchor.part).toBe(type === 'freight' ? 'tender' : 'body');
      expect(anchor.position.x).toBeCloseTo(site.track.x, 7);
    },
  );
});
