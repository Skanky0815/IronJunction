import { loadingWorld } from '../../src/test-levels/loading-world';
import { settleShunter } from '../helpers/uncouple';
import { grantOffers } from '../helpers/line-arrival';
import { describe, expect, it } from 'vitest';
import { t3BeforeA } from '../helpers/west-entry';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { nearest } from '../../src/simulation/geometry';
import { brakingDistance, SHUNTING_LIMIT } from '../../src/simulation/motion';
import { canService } from '../../src/simulation/service';
import { detectRoute } from '../../src/simulation/detected-routes';
import {
  signalAspect,
  signalLocked,
  switchLockReason,
} from '../../src/simulation/signalling';
import { locate, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import type { Consist, GameState } from '../../src/shared/types';

function until(s: GameState, done: () => boolean, max = 60000) {
  for (let i = 0; i < max && !done(); i++) {
    tick(s);
    grantOffers(s);
    noOverlap(s);
  }
  expect(done(), s.consists.map((c) => `${c.id}: ${c.status}`).join(', ')).toBe(
    true,
  );
}
function noOverlap(s: GameState) {
  const o = occupancy(s);
  for (let i = 0; i < o.length; i++)
    for (let j = i + 1; j < o.length; j++)
      if (o[i].vehicleId !== o[j].vehicleId && o[i].edgeId === o[j].edgeId)
        expect(
          Math.min(o[i].high, o[j].high) - Math.max(o[i].low, o[j].low),
        ).toBeLessThanOrEqual(1e-6);
}
function goal(s: GameState, x: number, y: number) {
  const hit = Object.values(s.network.edges)
    .map((edge) => ({ edgeId: edge.id, ...nearest(edge.geometry, { x, y }) }))
    .sort((a, b) => a.separation - b.separation)[0];
  expect(hit.separation).toBeLessThan(18);
  return { edgeId: hit.edgeId, distance: hit.distance };
}
function driveTo(s: GameState, c: Consist, x: number, y: number) {
  applyCommand(s, { type: 'driveTo', consistId: c.id, ...goal(s, x, y) });
}
function dispatch(s: GameState, c: Consist, x: number, y: number) {
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  driveTo(s, c, x, y);
}
function signal(s: GameState, id: string) {
  return s.network.signals.find((sig) => sig.id === id)!;
}
function switchState(s: GameState, id: string) {
  return s.network.switches.find((sw) => sw.id === id)!.active;
}
function roundTrip(s: GameState) {
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
}
function vehicleIds(s: GameState) {
  return s.consists.flatMap((c) => c.vehicleIds).sort();
}

describe('E2E-Parität: Fahrten und Signale', () => {
  it('bremst nach Anhalten mit Betriebsbremsung, behält die Fahrstraße und löst sie im Stillstand selbst auf', () => {
    const s = createWorld(),
      c = s.consists[0];
    dispatch(s, c, 560, 350);
    expect(c.journey).toEqual({ edgeId: 'g1', distance: expect.any(Number) });
    until(s, () => c.speed === SHUNTING_LIMIT);
    expect(brakingDistance(c.speed).toFixed(1)).toBe('37.1');
    const head = c.head;
    applyCommand(s, { type: 'stop', consistId: c.id });
    expect(c.status).toBe('Betriebsbremsung');
    expect(s.reservations.map((r) => [r.id, r.phase])).toEqual([
      ['F-c1', 'active'],
    ]);
    roundTrip(s);
    tick(s);
    expect(c.speed).toBeGreaterThan(0);
    expect(s.reservations).toHaveLength(1);
    until(s, () => c.speed === 0 && c.target === null);
    expect(c.head).toBeCloseTo(head + brakingDistance(SHUNTING_LIMIT), 6);
    expect(brakingDistance(c.speed).toFixed(1)).toBe('0.0');
    expect(c.status).toBe('Angehalten');
    expect(c.journey).toBeUndefined();
    expect(s.reservations).toEqual([]);
    expect(switchLockReason(s, 'W01') ?? '').not.toContain('Fahrstraße');
  });

  it('hält eine Zugfahrt bei gesperrtem A, stellt A nach Freigabe auf Hp1 und lässt es nach Vorbeifahrt auf Halt fallen', () => {
    const s = createWorld(),
      c = t3BeforeA(s, 200);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    expect(signalAspect(s, 'A')).toBe('halt');
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
    dispatch(s, c, 560, 350);
    expect(s.reservations.map((r) => [r.id, r.mode])).toEqual([
      ['F-c1', 'train'],
    ]);
    expect(c.signalWait?.signalId).toBe('A');
    expect(signalAspect(s, 'A')).toBe('halt');
    for (let i = 0; i < 40; i++) {
      tick(s);
      grantOffers(s);
    }
    expect(c.speed).toBeGreaterThan(0);
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: true });
    tick(s);
    const r = s.reservations.find((r) => r.id === 'F-c1')!;
    const passA = r.signals.find((a) => a.signalId === 'A')!.passAt;
    expect(c.head).toBeLessThan(passA);
    expect(signalAspect(s, 'A')).toBe('proceed');
    expect(signalLocked(s, 'A')).toBe(true);
    applyCommand(s, { type: 'signal', signalId: 'A', enabled: false });
    expect(signal(s, 'A').enabled).toBe(true);
    expect(signalAspect(s, 'A')).toBe('proceed');
    roundTrip(s);
    until(s, () => c.head <= passA && c.speed > 0);
    expect(signalAspect(s, 'A')).toBe('proceed');
    until(s, () => c.head > passA + 1e-6);
    expect(signalAspect(s, 'A')).toBe('halt');
    until(s, () => !c.journey);
    expect(c.status).toBe('Ziel erreicht');
    expect(locate(s.network, c.path, c.head).edgeId).toBe('g1');
    expect(signalAspect(s, 'A')).toBe('halt');
    expect(s.reservations).toEqual([]);
  });

  it('wartet manuell vor SpW, sperrt den erkannten Weg SpW–Gl2 und fährt nach Freigabe zum gespeicherten Ziel', () => {
    const s = createWorld(),
      c = s.consists[0];
    expect(s.interlockingMode).toBe('manual');
    driveTo(s, c, 600, 350);
    until(s, () => c.target === null);
    expect(c.status).toMatch(/^Wartet vor Signal /);
    expect(c.signalWait?.signalId).toBe('SpW');
    expect(c.journey?.edgeId).toBe('g1');
    expect(detectRoute(s, 'SpW')?.edgeId).toBe('g1');
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
    expect(s.preparedRoutes.map((p) => [p.signalId, p.edgeId])).toEqual([
      ['SpW', 'g1'],
    ]);
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
    until(s, () => !c.journey);
    expect(c.status).toBe('Ziel erreicht');
    expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(220, 3);
  });

  it('übernimmt nach Umstellen von W01, W08 und der Schutzweiche W15 die Fahrstraße SpW–Gl5 beim Rangieren und lässt A auf Hp0', () => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    applyCommand(s, { type: 'switch', switchId: 'W08' });
    applyCommand(s, { type: 'switch', switchId: 'W15' });
    expect([switchState(s, 'W01'), switchState(s, 'W08')]).toEqual([
      'ab',
      'g4',
    ]);
    driveTo(s, c, 608, 332);
    expect(c.journey?.edgeId).toBe('g4');
    until(s, () => c.target === null);
    expect(c.status).toMatch(/^Wartet vor Signal /);
    expect(c.signalWait?.signalId).toBe('SpW');
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
    expect(s.preparedRoutes.map((p) => p.edgeId)).toEqual(['g4']);
    applyCommand(s, { type: 'signal', signalId: 'SpW', enabled: true });
    tick(s);
    expect(s.reservations[0].mode).toBe('shunt');
    expect(signalAspect(s, 'A')).toBe('halt');
    until(s, () => !c.journey);
    expect(signalAspect(s, 'A')).toBe('halt');
    expect(c.status).toBe('Ziel erreicht');
    expect(locate(s.network, c.path, c.head).edgeId).toBe('g4');
  });

  it('sperrt eine gestellte Weiche während der Fahrt zum Kuppelhalt und gibt sie nach dem Halt wieder frei', () => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, { type: 'switch', switchId: 'W02' });
    applyCommand(s, { type: 'switch', switchId: 'W01' });
    expect([switchState(s, 'W01'), switchState(s, 'W02')]).toEqual([
      'ab',
      'g2w',
    ]);
    dispatch(s, c, 680, 342);
    expect(s.reservations.map((r) => r.id)).toEqual(['F-c1']);
    until(s, () => c.speed > 0);
    expect(switchLockReason(s, 'W02')).toContain('F-c1');
    applyCommand(s, { type: 'switch', switchId: 'W02' });
    expect(switchState(s, 'W02')).toBe('g2w');
    until(s, () => !c.journey);
    expect(c.status).toBe('Halt vor belegtem Gleis');
    expect(s.reservations).toEqual([]);
    expect(switchLockReason(s, 'W02')).toBeNull();
    applyCommand(s, { type: 'switch', switchId: 'W02' });
    expect(switchState(s, 'W02')).toBe('ab2');
    expect(c.status).toBe('Halt vor belegtem Gleis');
  });
});

describe('E2E-Parität: Lokdienst und Ladung', () => {
  it('rangiert mit A auf Hp0 zum Bw-Wasserkran und fasst dort nur Wasser', () => {
    const s = createWorld(),
      c = s.consists[0],
      lok = s.vehicles['lok-01'];
    expect(c.movementMode).toBe('shunt');
    lok.water = 1000;
    s.interlockingMode = 'automatic';
    applyCommand(s, { type: 'signal', signalId: 'SpDw', enabled: true });
    applyCommand(s, {
      type: 'driveToWaterCrane',
      vehicleId: 'lok-01',
      craneId: 'depot',
    });
    expect(s.reservations[0].mode).toBe('shunt');
    expect(signalAspect(s, 'A')).toBe('halt');
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
    expect(c.movementMode).toBe('shunt');
    expect(canService(s, c, 'water')).toContain('Ankunft');
    until(s, () => !c.journey);
    expect(s.reservations).toEqual([]);
    expect(c.service?.kind).toBe('water');
    expect(c.status).toBe('Wasserfassen');
    const direction = c.path[0].direction;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(c.path[0].direction).toBe(direction);
    roundTrip(s);
    until(s, () => !c.service);
    expect(c.status).toBe('Lokdienst abgeschlossen');
    expect(lok.water).toBe(5000);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'service-water'),
    ).toMatchObject([
      {
        kind: 'success',
        radio: { role: 'driver', line: { vars: { partial: '0' } } },
      },
    ]);
  });

  it('erreicht die Bekohlung über die EKW per Fahrziel und bekohlt erst die stehende Lok', () => {
    const s = createWorld(),
      c = s.consists[0],
      lok = s.vehicles['lok-01'];
    c.path = [{ edgeId: 'g1', direction: -1 }];
    c.head = 210;
    lok.fuel = 200;
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'shunt' });
    applyCommand(s, {
      type: 'driveToCoalCrane',
      vehicleId: lok.id,
      craneId: 'bw',
    });
    expect(s.reservations[0].switches).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ switchId: 'W15', branch: 'ekwSlip' }),
        expect.objectContaining({ switchId: 'W17', branch: 'ekwSlip' }),
      ]),
    );
    until(s, () => c.speed > 0);
    expect(canService(s, c, 'coal')).not.toBeNull();
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'coal' });
    expect(c.service).toBeUndefined();
    until(s, () => !c.journey && !c.reverseGoal);
    expect(s.reservations).toEqual([]);
    expect(c.service?.kind).toBe('coal');
    expect(c.status).toBe('Bekohlung');
    until(s, () => !c.service);
    expect(c.status).toBe('Lokdienst abgeschlossen');
    expect(lok.fuel).toBeCloseTo(1900, 7);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'service-coal'),
    ).toMatchObject([
      {
        kind: 'success',
        radio: { role: 'driver', line: { vars: { partial: '0' } } },
      },
    ]);
  });

  it('stellt Weichen automatisch, holt die offenen Wagen, lädt sie im Schotterwerk auf 15/15 t und bleibt speicherbar', () => {
    const s = loadingWorld(),
      c = s.consists[0],
      ids = vehicleIds(s);
    expect(switchState(s, 'W02')).toBe('ab2');
    dispatch(s, c, 680, 342);
    expect(switchState(s, 'W01')).toBe('ab');
    expect(switchState(s, 'W02')).toBe('g2w');
    until(s, () => !c.journey);
    expect(c.status).toBe('Halt vor belegtem Gleis');
    const consistsBefore = s.consists.map((o) => [o.id, o.vehicleIds] as const),
      ownBefore = [...c.vehicleIds];
    applyCommand(s, { type: 'couple', consistId: c.id });
    settleShunter(s);
    const coupled = consistsBefore
      .filter(([id]) => !s.consists.some((o) => o.id === id))
      .flatMap(([, ids]) => ids);
    expect(coupled.length).toBeGreaterThan(0);
    expect([...c.vehicleIds].sort()).toEqual([...ownBefore, ...coupled].sort());
    const wagons = c.vehicleIds.filter((id) => id.startsWith('wagen-'));
    expect(wagons.sort()).toEqual([...coupled].sort());
    applyCommand(s, { type: 'reverse', consistId: c.id });
    dispatch(s, c, 150, 350);
    until(s, () => !c.journey);
    expect(c.status).toBe('Ziel erreicht');
    applyCommand(s, { type: 'reverse', consistId: c.id });
    const bufferStop = s.network.stopMarkers.find((m) => m.id === 'Sh-mine')!;
    expect(goal(s, 1760, 540).edgeId).toBe('mine');
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'mine',
      distance: bufferStop.position.distance - 10,
    });
    expect(c.journey?.edgeId).toBe('mine');
    until(s, () => !c.journey);
    expect(c.status).toBe('Ziel erreicht');
    expect(switchState(s, 'W18')).toBe('mineLead');
    expect(locate(s.network, c.path, c.head).edgeId).toBe('mine');
    expect(s.reservations).toEqual([]);
    applyCommand(s, { type: 'cargo', consistId: c.id });
    const orders = s.orders.filter((o) => wagons.includes(o.vehicleId));
    expect(c.quarry).toBeDefined();
    expect(
      orders.filter((o) => o.phase === 'working').length,
    ).toBeLessThanOrEqual(1);
    const direction = c.path[0].direction;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(c.path[0].direction).toBe(direction);
    roundTrip(s);
    until(s, () => !c.quarry && orders.every((o) => o.phase === 'ready'));
    for (const id of wagons) {
      expect(s.vehicles[id].load).toBeCloseTo(15, 6);
      expect(s.vehicles[id].capacity).toBe(15);
    }
    expect(vehicleIds(s)).toEqual(ids);
    roundTrip(s);
  });
});

describe('E2E-Parität: G 8.1 Übergabe', () => {
  it('führt den G 8.1 als Zugfahrt, lässt ihn vor gesperrtem N warten, schützt ihn vor Spielerbefehlen und lässt ihn nach Freigabe einfahren', () => {
    const s = loadingWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: false });
    const resident = new Set(Object.keys(s.vehicles));
    applyCommand(s, { type: 'requestFreight' });
    const arrived = Object.keys(s.vehicles).filter((id) => !resident.has(id));
    expect(arrived).toEqual(expect.arrayContaining(s.freight!.incomingIds));
    expect(arrived.sort()).toEqual(
      [...s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds].sort(),
    );
    until(s, () => !!s.freight?.waitReason.includes('Signal N'));
    expect(s.freight!.phase).toBe('atSignal');
    const train = s.consists.find((c) => c.id === 'uebergabe')!;
    expect(train.vehicleIds[0]).toBe('g8-01');
    expect(train.movementMode).toBe('train');
    const before = structuredClone(train);
    applyCommand(s, { type: 'stop', consistId: train.id });
    applyCommand(s, {
      type: 'driveTo',
      consistId: train.id,
      edgeId: 'g4',
      distance: 100,
    });
    expect(s.events.at(-1)?.message).toContain('Streckendienst');
    expect(train).toEqual(before);
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
    until(s, () => s.freight?.phase === 'arriving');
    expect(train.movementMode).toBe('train');
    expect(
      s.reservations.find((r) => r.consistId === train.id)?.mode ?? 'train',
    ).toBe('train');
    roundTrip(s);
  });

  it('übernimmt im manuellen Stellwerk eine vorab gesperrte und freigegebene Einfahrt N–Gl5 ohne Zwischenhalt', () => {
    const s = loadingWorld();
    expect(s.interlockingMode).toBe('manual');
    applyCommand(s, { type: 'requestFreight' });
    until(s, () => !!s.freight?.waitReason.includes('Bahnhof'));
    expect(s.freight!.phase).toBe('atSignal');
    const train = s.consists.find((c) => c.id === 'uebergabe')!;
    expect(switchState(s, 'W09')).toBe('g1e');
    applyCommand(s, { type: 'switch', switchId: 'W09' });
    applyCommand(s, { type: 'switch', switchId: 'W04' });
    expect([switchState(s, 'W09'), switchState(s, 'W04')]).toEqual([
      'cd2',
      'g4o',
    ]);
    expect(detectRoute(s, 'N')?.edgeId).toBe('g4');
    applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
    applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
    expect(signalAspect(s, 'N')).toBe('diverging');
    until(s, () => s.freight?.phase === 'arriving');
    let waitedAtGround = false;
    until(s, () => {
      if (train.signalWait?.signalId === 'SpO') waitedAtGround = true;
      return s.freight?.phase === 'clearingWest';
    });
    expect(waitedAtGround).toBe(false);
    expect(train.movementMode).toBe('train');
    roundTrip(s);
  });
});
