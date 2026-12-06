import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { clearBeyondSignal } from '../../src/simulation/station-stops';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { consistLength, locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

function clearWest(s: GameState) {
  parkShunterInShed(s);
}

it('setzt die G 8.1 nach dem Abkuppeln als Rangierfahrt um und fährt erst ab Gleis 2 als Zugfahrt aus', () => {
  const s = createWorld();
  clearWest(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'requestFreight' });
  const spw = s.network.signals.find((sig) => sig.id === 'SpW')!;
  let westStop = NaN;
  const reached = new Set<string>();
  let trainFrom: { edgeId: string; distance: number } | null = null;
  for (let i = 0; i < 60000 && s.freight!.phase !== 'waiting'; i++) {
    tick(s);
    const c = s.consists.find((c) => c.id === 'uebergabe')!;
    const p = locate(s.network, c.path, c.head);
    const r = s.reservations.find((r) => r.consistId === c.id);
    const phase = s.freight!.phase;
    if (phase !== 'clearingWest' && phase !== 'returnEast') continue;
    expect(c.vehicleIds).toEqual(['g8-01']);
    westStop = clearBeyondSignal(
      s.network,
      'SpW',
      consistLength(s, c),
    ).distance;
    if (r) expect(r.mode).toBe(c.movementMode);
    if (c.speed > 0 && phase === 'clearingWest') {
      expect(c.movementMode).toBe('shunt');
      expect(r?.signals.some((a) => a.signalId === 'A') ?? false).toBe(false);
    }
    if (c.speed > 0 && c.movementMode === 'train')
      trainFrom ??= { edgeId: p.edgeId, distance: p.distance };
    if (c.speed === 0 && p.edgeId === 'west') reached.add(`west ${p.distance}`);
  }
  expect(s.freight!.phase).toBe('waiting');
  expect(
    [...reached].some((x) => Math.abs(Number(x.slice(5)) - westStop) < 1e-6),
  ).toBe(true);
  expect(
    westStop +
      consistLength(
        s,
        s.consists.find((c) => c.id === 'uebergabe')!,
      ),
  ).toBeLessThan(spw.position.distance);
  expect(trainFrom?.edgeId).toBe('g1');
  const gl1 = s.network.stopMarkers.find((m) => m.id === 'H-Gl2-O')!;
  expect(trainFrom!.distance).toBeGreaterThanOrEqual(gl1.position.distance);
  expect(trainFrom!.distance).toBeLessThan(gl1.position.distance + 5);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
