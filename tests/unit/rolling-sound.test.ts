import { describe, expect, it } from 'vitest';
import {
  audibleTrains,
  axlesOf,
  brakeForce,
  type RollingVehicle,
} from '../../src/ui/sound/rolling-hearing';
import { railKnocks } from '../../src/ui/sound/rolling-joints';
import { curveSqueal, radiusAt } from '../../src/ui/sound/curve-squeal';
import { squealAt } from '../../src/ui/sound/rolling-voices';
import { startStation } from '../../src/simulation/district';
import { stationKeys } from '../../src/shared/district';
import { COUPLER_GAP, vehiclePoses } from '../../src/simulation/track';

const everywhere = {
  at: { x: 0, y: 0 },
  height: 10,
  side: () => 0,
  beyond: () => 0,
  fadeMeters: 100,
};

function ride(speed: number, seconds: number, axles: number[]) {
  const step = 0.05;
  const times: number[] = [];
  let until: number | undefined;
  for (let i = 0; i * step < seconds; i++) {
    const vehicle: RollingVehicle = {
      id: 'w',
      meters: 1000 + i * step * speed,
      axles,
      share: 1,
    };
    const now = railKnocks(vehicle, speed, until);
    until = now.until;
    for (const { delay } of now.knocks) times.push(i * step + delay);
  }
  return times.sort((a, b) => a - b);
}

describe('Rollen und Bremsen', () => {
  it('schlägt je Achse an jedem Schienenstoß genau einmal', () => {
    const times = ride(10, 30, [-2.5, 2.5]);
    expect(times.length).toBeGreaterThanOrEqual(40);
    expect(times.length).toBeLessThanOrEqual(41);
    for (const [i, t] of times.entries())
      if (i > 1) expect(t - times[i - 2]).toBeCloseTo(1.5);
  });

  it('versetzt die Schläge um den Abstand der Wagenmitten', () => {
    const state = startStation('falkenried');
    const train = state.consists.find(
      (c) => !c.offstage && c.vehicleIds.length >= 2,
    )!;
    const [a, b] = train.vehicleIds.map((id) => state.vehicles[id]);
    train.speed = 10;
    a.mileage = 0;
    b.mileage = 12;
    const poses = vehiclePoses(state).filter(
      (p) => p.id === a.id || p.id === b.id,
    );
    const ears = { ...everywhere, at: poses[1] };
    const [front, back] = audibleTrains(state, ears, poses)[0].vehicles;
    expect(front.meters).toBeCloseTo(0);
    expect(back.meters).toBeCloseTo(-((a.length + b.length) / 2 + COUPLER_GAP));
    expect(back.share).toBe(1);
  });

  it('spielt auch hinter dem ersten Schienenstoß gültige Klangvarianten', () => {
    const vehicle = { id: 'w', meters: -16, axles: [0], share: 1 };
    const { knocks } = railKnocks(vehicle, 10, undefined);
    expect(knocks).toHaveLength(1);
    expect(knocks[0].delay).toBeCloseTo(0.1);
    expect(knocks[0].index).toBeGreaterThanOrEqual(0);
  });

  it('begrenzt die Schläge im Zeitraffer', () => {
    expect(ride(110, 10, [0]).length).toBeLessThanOrEqual(52);
  });

  it('holt nach einem Sprung keine Schläge nach', () => {
    const vehicle = { id: 'w', meters: 90000, axles: [0], share: 1 };
    expect(railKnocks(vehicle, 10, 100).knocks.length).toBeLessThan(2);
    expect(railKnocks(vehicle, 10, 200000).until).toBeCloseTo(90003);
  });

  it('kennt Achsen von Wagen, Drehgestellwagen und Loks', () => {
    expect(axlesOf({ kind: 'wagon', length: 9 })).toHaveLength(2);
    expect(axlesOf({ kind: 'coach', length: 19 })).toHaveLength(4);
    expect(axlesOf({ kind: 'locomotive', length: 18 })).toHaveLength(6);
  });

  it('bremst hörbar nur beim Bremsen, nicht beim Ausrollen', () => {
    expect(brakeForce({ speed: 5, acceleration: -0.01 })).toBe(0);
    expect(brakeForce({ speed: 5, acceleration: 0.3 })).toBe(0);
    expect(brakeForce({ speed: 0, acceleration: -0.65 })).toBe(0);
    expect(brakeForce({ speed: 5, acceleration: -0.65 })).toBe(1);
  });

  it('quietscht nur bei langsamer Fahrt', () => {
    expect(squealAt(0)).toBe(0);
    expect(squealAt(5.5)).toBe(0);
    expect(squealAt(8)).toBe(0);
    expect(squealAt(2.5)).toBeCloseTo(1);
    expect(squealAt(0.1)).toBeLessThan(squealAt(2.5));
  });

  it.each(stationKeys)(
    'quietscht in %s im Bogen, nie auf der Geraden',
    (id) => {
      const { network } = startStation(id);
      let curves = 0;
      for (const [edgeId, { geometry }] of Object.entries(network.edges))
        for (let distance = 5; distance < geometry.length; distance += 10) {
          const at = { edgeId, distance };
          const loud = curveSqueal(network, at, 5);
          if (radiusAt(network, at) > 450) expect(loud).toBe(0);
          if (loud) curves++;
          expect(curveSqueal(network, at, 0.5)).toBe(0);
        }
      expect(curves).toBeGreaterThan(0);
    },
  );

  it.each(stationKeys)('hört in %s auch Wagen ohne Lok', (station) => {
    const state = startStation(station);
    const train = state.consists.find(
      (c) =>
        !c.offstage &&
        c.vehicleIds.every((id) => state.vehicles[id].kind !== 'locomotive'),
    );
    const hear = () => audibleTrains(state, everywhere, vehiclePoses(state));
    expect(hear()).toEqual([]);
    if (!train) return;
    train.speed = 3;
    expect(hear().map((t) => t.id)).toEqual([train.id]);
  });
});

it.each([
  ['Preußische S 3', 7],
  ['Preußische S 4', 8],
  ['Preußische S 5.1', 8],
  ['Preußische S 5.2', 8],
  ['Preußische S 6', 8],
  ['Preußische S 10', 9],
  ['Preußische S 10.1', 9],
  ['Preußische T 13', 4],
  ['Oldenburgische T 13', 4],
  ['Elsaß-Lothringische T 13', 4],
  ['Preußische T 13.1', 4],
  ['Oldenburgische T 13.1', 4],
] as const)(
  'legt Schienenstöße von %s auf die tatsächlichen Achsen beider Fahrtrichtungen',
  (model, count) => {
    const loco = { kind: 'locomotive' as const, model, length: 11.1 };
    const forward = axlesOf({ ...loco, facing: 1 });
    expect(forward).toHaveLength(count);
    expect(axlesOf({ ...loco, facing: -1 })).toEqual(forward.map((x) => -x));
  },
);
