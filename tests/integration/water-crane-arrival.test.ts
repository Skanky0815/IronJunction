import {
  serviceLocomotive,
  serviceLines,
} from '../../src/simulation/train-services';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { describe, it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { vehiclePoses, occupancy } from '../../src/simulation/track';
import { nearestWaterAnchor } from '../../src/shared/vehicle-service-anchors';
import {
  waterCraneSites,
  waterCraneConnection,
} from '../../src/simulation/water-cranes';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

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
  v.water = 1000;
  return s;
}
function command(s: GameState) {
  applyCommand(s, {
    type: 'driveToWaterCrane',
    vehicleId: 'lok-01',
    craneId: 'depot',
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
  const site = waterCraneSites(s.network).find((site) => site.id === 'depot')!;
  const pose = vehiclePoses(s).find((p) => p.id === 'lok-01')!;
  const anchor = nearestWaterAnchor(
    s.vehicles['lok-01'].model,
    pose,
    site.ground,
  )!;
  const along =
    (anchor.position.x - site.track.x) * Math.cos(site.restAngle) +
    (anchor.position.y - site.track.y) * Math.sin(site.restAngle);
  expect(along).toBeCloseTo(0, 7);
  expect(
    Math.hypot(
      anchor.position.x - site.ground.x,
      anchor.position.y - site.ground.y,
    ),
  ).toBeCloseTo(2.88, 7);
  expect(waterCraneConnection(s, 'lok-01', site)).not.toBeNull();
  expect(s.consists[0].service?.kind).toBe('water');
  expect(
    s.reservations.filter((r) => r.consistId === s.consists[0].id),
  ).toHaveLength(0);
}
describe('präzise Anfahrt zum Bw-Wasserkran', () => {
  it.each([
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const)(
    'trifft bei Anfahrt %s und Fahrzeugausrichtung %s die Luke ohne Positionssprünge',
    (direction, facing) => {
      const s = nearCrane(direction, facing);
      command(s);
      arrive(s);
      assertAligned(s);
      expect(validateSave(s)).toEqual(s);
      applyCommand(s, {
        type: 'service',
        consistId: s.consists[0].id,
        kind: 'water',
      });
      expect(s.consists[0].service?.kind).toBe('water');
      expect(validateSave(s)).toEqual(s);
    },
  );
  it('wendet auf dem Weg aus dem Bahnhof dieselben Signalsperren an und behält das genaue Ziel', () => {
    const s = createWorld();
    s.interlockingMode = 'automatic';
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: false });
    command(s);
    expect(
      (s.consists[0].journey?.final ?? s.consists[0].journey)?.edgeId,
    ).toBe('shed');
    for (let i = 0; i < 8000 && s.consists[0].target !== null; i++) tick(s);
    expect(
      (s.consists[0].journey?.final ?? s.consists[0].journey)?.edgeId,
    ).toBe('shed');
    expect(s.consists[0].speed).toBe(0);
    expect(
      waterCraneConnection(s, 'lok-01', waterCraneSites(s.network)[0]),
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
      if (mode === 'service') c.service = { kind: 'water', remaining: 20 };
      const before = structuredClone(s);
      command(s);
      expect(s.consists).toEqual(before.consists);
      expect(s.network).toEqual(before.network);
      expect(s.reservations).toEqual(before.reservations);
      expect(s.events.at(-1)?.kind).toBe('warning');
    }
  });
});

describe('T11 und G8.1 am Bw-Wasserkran', () => {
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
      c.head =
        direction === 1
          ? s.network.edges.shed.geometry.length - 120 + v.length / 2
          : 15 + v.length / 2;
      applyCommand(s, {
        type: 'driveToWaterCrane',
        vehicleId: v.id,
        craneId: 'depot',
      });
      for (
        let i = 0;
        i < 6000 && (c.journey || c.reverseGoal || c.target !== null);
        i++
      )
        tick(s);
      expect(c.journey).toBeUndefined();
      expect(c.target).toBeNull();
      const site = waterCraneSites(s.network)[0];
      expect(waterCraneConnection(s, v.id, site)).not.toBeNull();
      expect(c.service?.kind).toBe('water');
      const parts = Object.fromEntries(
        vehiclePartPoses(s, v.id).map((p) => [p.partId, p]),
      );
      const pose = vehiclePoses(s).find((p) => p.id === v.id)!;
      const anchor = nearestWaterAnchor(v.model, pose, site.ground, parts)!;
      expect(anchor.part).toBe(type === 'freight' ? 'tender' : 'body');
      expect(anchor.position.x).toBeCloseTo(site.track.x, 7);
    },
  );
  it('führt die G8.1-Teile und den Tenderfüllpunkt über denselben geordneten Kurvenpfad', () => {
    const s = createWorld(),
      c = s.consists[0],
      v = serviceLocomotive(s.vehicles, serviceLines.freight);
    delete s.vehicles['lok-01'];
    s.vehicles[v.id] = v;
    c.vehicleIds = [v.id];
    c.path = [{ edgeId: 'coal', direction: 1 }];
    c.head = v.length;
    const parts = vehiclePartPoses(s, v.id);
    expect(parts.map((p) => p.partId)).toEqual(['engine', 'tender']);
    expect(Math.abs(parts[0].angle - parts[1].angle)).toBeGreaterThan(0.005);
    expect(parts.reduce((sum, p) => sum + p.length, 0)).toBeCloseTo(v.length);
    const pose = vehiclePoses(s)[0],
      map = Object.fromEntries(parts.map((p) => [p.partId, p]));
    const p = nearestWaterAnchor(
      v.model,
      pose,
      { x: parts[1].x, y: parts[1].y - 3 },
      map,
    )!;
    expect(p.part).toBe('tender');
    expect(
      Math.hypot(p.position.x - parts[1].x, p.position.y - parts[1].y),
    ).toBeLessThan(parts[1].length / 2);
    const before = parts.map((p) => ({
      part: p.partId,
      x: p.x,
      y: p.y,
      angle: p.angle,
    }));
    applyCommand(s, { type: 'reverse', consistId: c.id });
    vehiclePartPoses(s, v.id).forEach((p, i) => {
      expect(p.x).toBeCloseTo(before[i].x);
      expect(p.y).toBeCloseTo(before[i].y);
      expect(Math.cos(p.angle)).toBeCloseTo(Math.cos(before[i].angle));
    });
  });
});
