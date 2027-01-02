import { describe, expect, it } from 'vitest';
import {
  audibleTrains,
  axlesOf,
  brakeForce,
} from '../../src/ui/sound/rolling-hearing';
import { railJoints } from '../../src/rendering/tracks/map-rail-joints';
import { sleeperLayout } from '../../src/rendering/tracks/map-sleeper-parts';
import { jointTone } from '../../src/ui/sound/joint-tone';
import { wagonClasses } from '../../src/simulation/wagon-classes';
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

function passage(direction: 1 | -1) {
  const state = startStation('falkenried');
  const { edge, joints } = sleeperLayout(state.network).bands.find(
    (b) => b.joints.length >= 4,
  )!;
  const distance = joints[1];
  const at = direction === 1 ? distance : edge.geometry.length - distance;
  const train = state.consists.find((c) => !c.offstage)!;
  const id = train.vehicleIds[0];
  const v = state.vehicles[id];
  Object.assign(v, {
    kind: 'wagon',
    model: 'test',
    length: 10,
    mileage: 123.456,
  });
  state.consists = [train];
  train.vehicleIds = [id];
  train.path = [{ edgeId: edge.id, direction }];
  train.head = at + 2;
  train.speed = 10;
  state.speed = 1;
  const advance = (meters: number) => {
    const prev = {
      ...state,
      vehicles: Object.fromEntries(
        train.vehicleIds.map((key) => [key, { ...state.vehicles[key] }]),
      ),
    };
    train.head += meters;
    for (const key of train.vehicleIds)
      state.vehicles[key].mileage += meters / 1000;
    state.time += meters / 10;
    return railKnocks(prev, state);
  };
  return { advance, distance, v, state, train };
}

describe('Rollen und Bremsen', () => {
  it.each([1, -1] as const)(
    'schlägt in Richtung %i pro Achse genau einmal am selben Gleispunkt',
    (direction) => {
      const { advance, distance } = passage(direction);
      const first = advance(0.4);
      expect(first).toHaveLength(1);
      expect(first[0].joint.distance).toBe(distance);
      expect(first[0].delay).toBeCloseTo(0.04);
      expect(advance(0)).toEqual([]);
      expect(advance(4)).toEqual([]);
      const second = advance(2);
      expect(second).toHaveLength(1);
      expect(second[0].joint).toBe(first[0].joint);
      expect(second[0].delay).toBeCloseTo(0.12);
    },
  );
  it('lässt auch den dritten Wagen am festen Stoß klacken', () => {
    const { train, v, state, advance, distance } = passage(1);
    for (const id of ['a', 'b']) {
      state.vehicles[id] = { ...v, id, mileage: 17 };
      train.vehicleIds.unshift(id);
      train.head += v.length + COUPLER_GAP;
    }
    const hits = advance(0.5).filter((hit) => hit.joint.distance === distance);
    expect(hits.map((hit) => hit.vehicle.id)).toEqual([v.id]);
  });
  it('überspringt im Zeitraffer keine Achse und holt nach Zeitsprüngen nichts nach', () => {
    const { state, advance } = passage(1);
    state.speed = 4;
    const hits = advance(6);
    expect(hits).toHaveLength(2);
    expect(hits[1].delay - hits[0].delay).toBeCloseTo(0.13);
    expect(advance(100)).toEqual([]);
  });
  it('nutzt die Mitte der gemeinsamen Doppelschwelle auf beiden Weichenästen', () => {
    const { network } = startStation('falkenried');
    const plans = sleeperLayout(network).plans;
    const pair = [...plans.values()]
      .map((plan) =>
        plan.filter((s) => s.paired && Object.keys(s.contacts).length === 2),
      )
      .find((p) => p.length >= 2)!;
    for (const [id, d] of Object.entries(pair[0].contacts)) {
      const center = (d + pair[1].contacts[id]) / 2;
      expect(
        railJoints(network)[id].filter(
          (j) => Math.abs(j.distance - center) < 0.2,
        ),
      ).toHaveLength(1);
      expect(railJoints(network)[id].some((j) => j.distance === center)).toBe(
        true,
      );
    }
  });
  it('nutzt die Achszahl der Wagenbauart', () => {
    for (const c of wagonClasses)
      expect(
        axlesOf({ kind: 'wagon', model: c.model, length: c.length }),
        c.model,
      ).toHaveLength(c.axles);
  });
  it('färbt beladene Wagen dunkler und die Lok tiefer als ihren Tender', () => {
    const { v } = passage(1);
    const empty = jointTone({ ...v, load: 0, capacity: 10 }, 2, 17, 8);
    const full = jointTone({ ...v, load: 10, capacity: 10 }, 2, 17, 8);
    expect(full.rate).toBeLessThan(empty.rate);
    expect(full.treble).toBeLessThan(empty.treble);
    const loco = {
      ...v,
      kind: 'locomotive' as const,
      model: 'Preußische G 8.1',
      length: 18.29,
      facing: 1 as const,
    };
    expect(jointTone(loco, 1, 17, 8).rate).toBeLessThan(
      jointTone(loco, -6, 17, 8).rate,
    );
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
  ['Preußische S 2', 7],
  ['Preußische P 7', 9],
  ['Preußische G 1', 4],
  ['Preußische G 2', 6],
  ['Preußische G 4.1', 6],
  ['Preußische G 4.2', 6],
  ['Preußische G 4.3', 6],
  ['Preußische G 5.4', 7],
  ['Preußische G 5.1', 7],
  ['Preußische P 10', 10],
  ['Preußische S 7', 9],
  ['Preußische S 3', 7],
  ['Preußische S 4', 8],
  ['Preußische S 5.1', 8],
  ['Preußische P 3.1', 6],
  ['Preußische P 1', 6],
  ['Preußische P 6', 8],
  ['Preußische P 2', 6],
  ['Preußische P 3.2', 6],
  ['Sächsische VIII V1', 7],
  ['Sächsische XII H2', 9],
  ['Preußische P 4.1', 7],
  ['Preußische P 4.2', 8],
  ['Oldenburgische P 4.2', 8],
  ['Mecklenburgische VII', 8],
  ['Preußische S 5.2', 8],
  ['Preußische S 6', 8],
  ['Preußische S 10', 9],
  ['Preußische S 10.1', 9],
  ['Preußische S 10.2', 9],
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
