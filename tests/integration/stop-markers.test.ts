import { sample } from '../../src/simulation/geometry';
import { SIGNAL_STOP_DISTANCE } from '../../src/simulation/stop-distance';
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
import {
  LINE_LAYOUT as L,
  WEST_ACCESS_LENGTH,
} from '../../src/simulation/world-line-layout';

const RA_WEST = L.shuntLimit - WEST_ACCESS_LENGTH;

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
      'H-Gl5-O',
      'H-Gl5-W',
      'H-Strecke-O',
      'H-Strecke-W',
      'Ra-O',
      'Ra-W',
      'Sh-shed',
      'Sh-shedTwo',
      'Sh-standby',
      'Sh-coal',
      'H-Bw4',
      'Sh-goodsShed',
      'Sh-freeRamp',
      'Sh-mine',
      'Sh-mineSiding',
      'Sh-saw',
      'Sh-sawLogs',
    ].sort(),
  );
  for (const m of network.stopMarkers) {
    const edge = network.edges[m.position.edgeId];
    expect(m.position.distance).toBeGreaterThan(0);
    expect(m.position.distance).toBeLessThan(edge.geometry.length);
  }
  for (const edgeId of ['g0', 'g1']) {
    const edge = network.edges[edgeId];
    for (const direction of [-1, 1] as const) {
      const board = stopBoard(network, edgeId, direction)!;
      expect(board.platform).toBe(true);
      expect(sample(edge.geometry, board.position.distance).x).toBeCloseTo(
        direction === 1 ? 640 : 540,
        3,
      );
    }
  }
  expect(stopBoard(network, 'lead', 1, ['shuntLimit'])!.position.distance).toBe(
    RA_WEST,
  );
  const east = stopBoard(network, 'east', 1, ['shuntLimit'])!;
  expect(east.id).toBe('Ra-O');
  expect(east.position.distance).toBe(100);
  expect(east.position.distance).toBeLessThan(
    network.signals.find((x) => x.id === 'N')!.position.distance,
  );
});

it.each([
  ['Fo', 'P2', 'Sp2o'],
  ['Fw', 'Q2', 'Sp2w'],
])(
  'sichert in %s für beide Fahrtarten denselben Weg aus Gleis 2',
  (box, main, ground) => {
    const s = createWorld();
    const options = routeCatalog(s.network, box).filter(
      (r) =>
        r.signalId === main ||
        (r.signalId === ground && !s.network.edges[r.edgeId].shuntOnly),
    );
    expect(options).toHaveLength(1);
    expect(options[0].partnerSignalId).toBe(ground);
    const train = detectRoute(s, main)!;
    const shunt = detectRoute(s, ground)!;
    expect(shunt.path).toEqual(train.path.slice(0, shunt.path.length));
    expect(
      shunt.reservation.switches.map((sw) => [sw.switchId, sw.branch]),
    ).toEqual(train.reservation.switches.map((sw) => [sw.switchId, sw.branch]));
  },
);

it('beendet Fahrstraßen an der Halttafel bzw. Rangierhalttafel statt an festen Meterwerten', () => {
  const s = createWorld();
  expect(detectRoute(s, 'SpW')).toMatchObject({
    edgeId: 'g1',
    distance: stopBoard(s.network, 'g1', 1)!.position.distance,
  });
  applyCommand(s, { type: 'switch', switchId: 'W12' });
  expect(detectRoute(s, 'Sp1w')?.distance).toBe(RA_WEST);
  const train = routeCatalog(s.network, 'Fw').find(
    (r) => r.signalId === 'Q1' && r.edgeId === 'lead',
  )!;
  const blockSignal = s.network.signals.find((x) => x.id === 'Bkw2')!;
  expect(train.partnerSignalId).toBe('Sp1w');
  expect(train.distance).toBe(
    blockSignal.position.distance - SIGNAL_STOP_DISTANCE,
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
    distance: RA_WEST,
  });
  expect(c.target).not.toBeNull();
  run(s);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'lead',
    distance: RA_WEST,
  });
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'west',
    direction: 'outbound',
  });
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
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = 60;
  const marker = stopBoard(s.network, 'shed', 1, ['bufferStop'])!;
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'shed',
    distance: marker.position.distance + 5,
  });
  expect(c.target).toBeNull();
  expect(s.events.at(-1)?.message).toContain('Prellbock Lokschuppen');
  applyCommand(s, {
    type: 'move',
    consistId: c.id,
    edgeId: 'shed',
    distance: marker.position.distance,
  });
  run(s);
  expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(
    marker.position.distance,
    6,
  );
});

it('weist veränderte Gleismarker und ältere Spielstandversionen ab', () => {
  const s = createWorld();
  expect(validateSave(s)).toEqual(s);
  const moved = structuredClone(s);
  moved.network.stopMarkers[0].position.distance += 1;
  expect(() => validateSave(moved)).toThrow('Gleisnetzversion');
  expect(() => validateSave({ ...structuredClone(s), version: 21 })).toThrow(
    'nicht unterstützt',
  );
});

it.each([3e-5, 5])(
  'begrenzt ein Fahrziel %s m hinter der Prellbock-Haltscheibe auf die Haltscheibe statt endlos zu warten',
  (overshoot) => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    c.path = [{ edgeId: 'shed', direction: 1 }];
    c.head = 60;
    const marker = stopBoard(s.network, 'shed', 1, ['bufferStop'])!;
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'shed',
      distance: marker.position.distance + overshoot,
    });
    expect(c.journey).toEqual({
      edgeId: 'shed',
      distance: expect.closeTo(marker.position.distance, 6),
    });
    expect(s.events.map((e) => e.message).join(' ')).toContain(
      'Fahrziel auf die Tafel begrenzt',
    );
    for (let i = 0; i < 20000 && c.journey; i++) tick(s);
    expect(c.journey).toBeUndefined();
    expect(c.status).toBe('Ziel erreicht');
    expect(locate(s.network, c.path, c.head).distance).toBeCloseTo(
      marker.position.distance,
      6,
    );
    expect(validateSave(s)).toEqual(s);
  },
);
