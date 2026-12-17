import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, occupancy } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling';
import { blockSignalReason } from '../../src/simulation/block-signals';
import { lineStatus } from '../../src/simulation/line-blocks';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import {
  EAST_ACCESS_LENGTH,
  LINE_LAYOUT,
} from '../../src/simulation/world-line-layout';

const BK = LINE_LAYOUT.block - EAST_ACCESS_LENGTH;

const signal = (s: GameState, id: string) =>
  s.network.signals.find((x) => x.id === id)!;

function eastboundTrain() {
  const s = createWorld(),
    c = s.consists[0];
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'approachEast',
    distance: BK + 300,
  });
  return { s, c };
}

it('zeigt am Blocksignal Haltfall hinter dem Zug und gibt erst nach Räumung wieder frei', () => {
  const { s, c } = eastboundTrain();
  let passed = false,
    refusedModeChange = false;
  for (let i = 0; i < 20000 && c.journey; i++) {
    tick(s);
    const front = locate(s.network, c.path, c.head);
    const beyond = front.edgeId === 'approachEast' && front.distance > BK + 0.5;
    if (
      !beyond &&
      s.reservations.some((r) => r.signals.some((a) => a.signalId === 'Bk2'))
    ) {
      applyCommand(s, {
        type: 'blockPostMode',
        postId: 'Bk',
        automatic: false,
      });
      refusedModeChange ||=
        s.events.at(-1)?.message.includes('Erst nach der Durchfahrt') ?? false;
      expect(s.blockPosts[0].automatic).toBe(true);
    }
    if (beyond) {
      passed = true;
      expect(signalAspect(s, 'Bk2')).toBe('halt');
    }
    if (lineStatus(s, 'east').direction === 'outbound')
      expect(signalAspect(s, 'Bk1')).toBe('halt');
  }
  expect(passed).toBe(true);
  expect(refusedModeChange).toBe(true);
  expect(locate(s.network, c.path, c.head)).toMatchObject({
    edgeId: 'approachEast',
    distance: BK + 300,
  });
  expect(blockSignalReason(s, signal(s, 'Bk2'))).toContain(
    'Block belegt durch T 3',
  );
  expect(lineStatus(s, 'east').direction).toBe('outbound');
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'inbound',
  });
  expect(lineStatus(s, 'east').direction).toBe('outbound');
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  const parts = occupancy(s).filter((o) => o.consistId === c.id);
  expect(parts.every((o) => o.edgeId === 'approachEast' && o.low > BK)).toBe(
    true,
  );
});

it('gibt das Blocksignal erst frei, wenn der vorausfahrende Verband den Abschnitt vollständig geräumt hat', () => {
  const s = createWorld();
  const wagons = s.consists[1];
  wagons.path = [{ edgeId: 'approachEast', direction: 1 }];
  wagons.head = BK + 5;
  expect(blockSignalReason(s, signal(s, 'Bk2'))).toContain('Block belegt');
  wagons.head = BK - 5;
  expect(
    occupancy(s).some((o) => o.consistId === wagons.id && o.high > BK),
  ).toBe(false);
  expect(blockSignalReason(s, signal(s, 'Bk2'))).toBeNull();
});

it('bedient die Blockstelle von Hand nur bei freiem Block und speichert den Modus', () => {
  const s = createWorld();
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'outbound',
  });
  expect(signalAspect(s, 'Bk2')).toBe('proceed');
  applyCommand(s, { type: 'signal', signalId: 'Bk2', enabled: true });
  expect(s.events.at(-1)?.message).toContain('Selbstblock aktiv');
  applyCommand(s, { type: 'blockPostMode', postId: 'Bk', automatic: false });
  expect(s.blockPosts[0].automatic).toBe(false);
  expect(signalAspect(s, 'Bk2')).toBe('halt');
  applyCommand(s, { type: 'signal', signalId: 'Bk2', enabled: true });
  expect(signalAspect(s, 'Bk2')).toBe('proceed');
  expect(signalAspect(s, 'Bk1')).toBe('halt');
  const wagons = s.consists[1];
  wagons.path = [{ edgeId: 'approachEast', direction: 1 }];
  wagons.head = BK + 200;
  expect(signalAspect(s, 'Bk2')).toBe('halt');
  wagons.path = [{ edgeId: 'g2', direction: 1 }];
  wagons.head = 235;
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  expect(loaded.blockPosts).toEqual([
    { id: 'Bk', automatic: false },
    { id: 'Bkw', automatic: true },
  ]);
  const bad = structuredClone(s);
  bad.blockPosts = [];
  expect(() => validateSave(bad)).toThrow('Blockstellen');
});

it('führt die Vorsignale Vbk1 und Vbk2 mit dem Bild ihres Blocksignals', () => {
  const s = createWorld();
  expect(signal(s, 'Vbk1')).toMatchObject({
    kind: 'distant',
    distantFor: 'Bk1',
    interlockingId: 'Bk',
  });
  expect(signal(s, 'Vbk2')).toMatchObject({
    kind: 'distant',
    distantFor: 'Bk2',
    interlockingId: 'Bk',
  });
  expect(signalAspect(s, 'Bk1')).toBe('halt');
  expect(signalAspect(s, 'Vbk1')).toBe('halt');
  s.lineBlocks.find((line) => line.id === 'east')!.direction = 'inbound';
  expect(signalAspect(s, 'Bk1')).toBe('proceed');
  expect(signalAspect(s, 'Vbk1')).toBe('proceed');
  expect(signalAspect(s, 'Vbk2')).toBe('halt');
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'outbound',
  });
  expect(signalAspect(s, 'Vbk2')).toBe('proceed');
  expect(signalAspect(s, 'Vbk1')).toBe('halt');
  const wagons = s.consists[1];
  wagons.path = [{ edgeId: 'approachEast', direction: 1 }];
  wagons.head = BK + 200;
  expect(signalAspect(s, 'Bk2')).toBe('halt');
  expect(signalAspect(s, 'Vbk2')).toBe('halt');
});

it.each(['automatic', 'manual'] as const)(
  'fährt nach Rückkehr zum Selbstblock über das Fahrt zeigende Blocksignal (%s)',
  (mode) => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, { type: 'interlockingMode', mode });
    applyCommand(s, { type: 'blockPostMode', postId: 'Bk', automatic: false });
    applyCommand(s, { type: 'blockPostMode', postId: 'Bk', automatic: true });
    expect(signal(s, 'Bk2').enabled).toBe(false);
    if (mode === 'manual')
      applyCommand(s, {
        type: 'requestLinePermission',
        lineId: 'east',
        direction: 'outbound',
      });
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
    applyCommand(s, {
      type: 'planMove',
      consistId: c.id,
      edgeId: 'approachEast',
      distance: BK + 300,
    });
    applyCommand(s, { type: 'setRoute', consistId: c.id });
    const r = s.reservations.find((r) => r.consistId === c.id)!;
    expect(r.signals.map((a) => a.signalId)).toContain('Bk2');
    for (const id of r.signals.map((a) => a.signalId))
      if (id !== 'Bk2')
        applyCommand(s, { type: 'signal', signalId: id, enabled: true });
    expect(signalAspect(s, 'Bk2')).toBe('proceed');
    applyCommand(s, { type: 'startRoute', routeId: r.id });
    expect(c.signalWait).toBeUndefined();
    for (let i = 0; i < 20000 && c.target !== null; i++) tick(s);
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'approachEast',
      distance: BK + 300,
    });
  },
);
