import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { orderFor, syncCargoVehicle } from '../../src/simulation/cargo';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { standardVariant } from '../../src/simulation/vehicle-variants';
import { consistLength } from '../../src/simulation/track';
import type { GameState } from '../../src/shared/types';

const byKey = (key: string) => wagonClasses.find((c) => c.key === key)!;

function replace(s: GameState, id: string, key: string, brakeCab = false) {
  const old = s.vehicles[id];
  s.vehicles[id] = wagonVehicle(
    byKey(key),
    { id, number: old.number, owner: old.owner },
    { ...standardVariant, brakeCab },
  );
  s.orders = s.orders.filter((o) => o.vehicleId !== id);
  const order = orderFor(s.vehicles[id]);
  s.orders.push(order);
  syncCargoVehicle(s.vehicles[id], order);
}

function deliver(site: 'mine' | 'saw', keys: [string, boolean][]) {
  const s = createWorld();
  const group = s.consists[site === 'mine' ? 1 : 2];
  group.vehicleIds.forEach((id, i) => replace(s, id, ...keys[i]));
  const c = s.consists[0];
  c.vehicleIds = [...group.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== group);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const edge = s.network.edges[site];
  applyCommand(s, {
    type: 'planMove',
    consistId: c.id,
    edgeId: site,
    distance: edge.geometry.length - 10,
  });
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  applyCommand(s, { type: 'startRoute', routeId: `F-${c.id}` });
  for (let i = 0; i < 30000 && c.target !== null; i++) tick(s);
  expect(c.target, s.events.at(-1)?.message).toBeNull();
  applyCommand(s, { type: 'releaseRoute', routeId: `F-${c.id}` });
  return { s, c };
}

function work(s: GameState, consistId: string) {
  applyCommand(s, { type: 'cargo', consistId });
  expect(s.orders.some((o) => o.phase === 'working')).toBe(true);
  for (let i = 0; i < 4000; i++) tick(s);
}

describe('Neue Wagenbauarten im Betrieb', () => {
  it('stellt Ommk und Ot ins Schotterwerk zu und belädt sie mit ihrem Ladegewicht', () => {
    const { s, c } = deliver('mine', [
      ['ommk', false],
      ['ot', false],
      ['ommk', true],
    ]);
    expect(s.vehicles['wagen-03'].length).toBeCloseTo(9.8, 6);
    expect(consistLength(s, c)).toBeCloseTo(8.591 + 9.1 + 8.5 + 9.8 + 3, 6);
    work(s, c.id);
    expect(
      ['wagen-01', 'wagen-02', 'wagen-03'].map((id) => s.vehicles[id].load),
    ).toEqual([20, 20, 20]);
    expect(s.vehicles['wagen-02'].cargo).toBe('Schotter');
  });

  it('stellt Rungen- und Langholzwagen ans Sägewerk zu und belädt sie mit Holz', () => {
    const { s, c } = deliver('saw', [
      ['smlru', false],
      ['hh', true],
      ['smlru', true],
    ]);
    work(s, c.id);
    expect(
      ['wagen-04', 'wagen-05', 'wagen-06'].map((id) => s.vehicles[id].load),
    ).toEqual([14, 15, 14]);
    expect(s.vehicles['wagen-05'].cargo).toBe('Holz');
  });

  it('baut jede Bauart des Katalogs als kuppelbares Fahrzeug', () => {
    for (const c of wagonClasses) {
      const v = wagonVehicle(c, {
        id: `test-${c.key}`,
        number: 'X',
        owner: 'Test',
      });
      expect(v.model).toBe(c.model);
      expect(v.kind).toBe(c.group === 'Person' ? 'coach' : 'wagon');
      expect(v.length).toBe(c.length);
      expect(v.brakeCab).toBe(c.cab === 'always');
    }
    expect(new Set(wagonClasses.map((c) => c.model)).size).toBe(
      wagonClasses.length,
    );
  });
});
