import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import {
  detectRoute,
  routeCatalog,
} from '../../src/simulation/detected-routes';
import { stopBoard } from '../../src/simulation/stop-markers';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

function run(s: GameState) {
  for (let i = 0; i < 20000 && s.consists.some((c) => c.target !== null); i++)
    tick(s);
  for (const r of [...s.reservations])
    applyCommand(s, { type: 'releaseRoute', routeId: r.id });
}

it('führt Halttafeln, Rangierhalttafeln und Prellböcke als gerichtete Gleismarker', () => {
  const { network } = createWorld();
  const ids = network.stopMarkers.map((m) => m.id).sort();
  expect(ids).toEqual(
    [
      'H-Gl1-O',
      'H-Gl1-W',
      'H-Gl2-O',
      'H-Gl2-W',
      'H-Gl3-O',
      'H-Gl3-W',
      'H-Gl4-O',
      'H-Gl4-W',
      'H-Strecke-O',
      'H-Strecke-W',
      'Ra-O',
      'Ra-W',
      'Sh-depot',
      'Sh-mine',
      'Sh-saw',
    ].sort(),
  );
  for (const m of network.stopMarkers) {
    const edge = network.edges[m.position.edgeId];
    expect(m.position.distance).toBeGreaterThan(0);
    expect(m.position.distance).toBeLessThan(edge.geometry.length);
  }
  // Gl1: one board per direction at the platform stops.
  expect(stopBoard(network, 'g1', 1)!.position.distance).toBe(360);
  expect(stopBoard(network, 'g1', -1)!.position.distance).toBe(260);
  // Ra 10 stand in front of the line blocks (signals V and N).
  expect(stopBoard(network, 'lead', 1, ['shuntLimit'])!.position.distance).toBe(
    100,
  );
  expect(stopBoard(network, 'east', 1, ['shuntLimit'])!.position.distance).toBe(
    90,
  );
});

it('beendet Fahrstraßen an der Halttafel bzw. Rangierhalttafel statt an festen Meterwerten', () => {
  const s = createWorld();
  // SpW → Gl1 (eastbound) ends at the eastbound stop board.
  expect(detectRoute(s, 'SpW')).toMatchObject({ edgeId: 'g1', distance: 360 });
  // Q1 → west (westbound) and the shunting route towards the line.
  const sp = routeCatalog(s.network, 'Bw').find(
    (r) => r.signalId === 'SpDw' && r.edgeId === 'lead',
  )!;
  expect(sp.distance).toBe(100);
  const train = routeCatalog(s.network, 'Bw').find(
    (r) => r.signalId === 'B' && r.edgeId === 'lead',
  )!;
  expect(train.distance).toBe(
    stopBoard(s.network, 'lead', 1)!.position.distance,
  );
});

it('lässt Rangierfahrten nicht über die Rangierhalttafel, Zugfahrten aber schon', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'reverse', consistId: c.id });
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'lead',
    distance: 200,
  });
  expect(c.target).toBeNull();
  expect(s.events.at(-1)?.message).toContain('Rangierhalttafel West');
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'lead',
    distance: 100,
  });
  expect(c.target).not.toBeNull();
  run(s);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'lead',
    distance: 100,
  });
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'lead',
    distance: 200,
  });
  expect(c.target).not.toBeNull();
  run(s);
  expect(locate(s.network, c.path, c.head).distance).toBe(200);
  expect(validateSave(s)).toEqual(s);
});

it('hält jede Fahrt vor der Prellbock-Haltscheibe', () => {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'reverse', consistId: c.id });
  applyCommand(s, { type: 'switch', switchId: 'W07' });
  const marker = stopBoard(s.network, 'depot', 1, ['bufferStop'])!;
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'depot',
    distance: marker.position.distance + 5,
  });
  expect(c.target).toBeNull();
  expect(s.events.at(-1)?.message).toContain('Prellbock Lokschuppen');
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'depot',
    distance: marker.position.distance,
  });
  run(s);
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(
    marker.position.distance,
    6,
  );
});

it('migriert v20-Stände ohne Gleismarker nach v21 und weist veränderte Marker ab', () => {
  const s = createWorld();
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'SpW' });
  const old = structuredClone(s) as unknown as {
    version: number;
    network: { stopMarkers?: unknown };
  };
  old.version = 20;
  delete old.network.stopMarkers;
  const before = structuredClone(old);
  const loaded = validateSave(old);
  expect(old).toEqual(before);
  expect(loaded.version).toBe(21);
  expect(loaded.network.stopMarkers).toEqual(s.network.stopMarkers);
  const moved = structuredClone(s);
  moved.network.stopMarkers[0].position.distance += 1;
  expect(() => validateSave(moved)).toThrow('Gleisnetzversion');
});
