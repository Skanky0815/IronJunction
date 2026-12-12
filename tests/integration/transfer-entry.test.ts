import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { NO_ENTRY_TRACK } from '../../src/simulation/transfer-entry';

const TRACKS = ['g2', 'g3', 'g4'];

function run(s: GameState, until: () => boolean, limit = 80000) {
  for (let i = 0; i < limit && !until(); i++) tick(s);
}
const lok = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
const trip = (s: GameState) => s.transfers.trips[0];
const track = (s: GameState) =>
  locate(s.network, lok(s).path, lok(s).head).edgeId;

function returning(neighbourId: string, mode: 'automatic' | 'manual') {
  const s = createWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'departTransfer',
    consistId: lok(s).id,
    neighbourId,
  });
  run(s, () => trip(s)?.phase === 'arrived', 200000);
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: 'lok-01',
    wagonIds: [],
  });
  applyCommand(s, { type: 'interlockingMode', mode });
  return s;
}

function park(s: GameState, wagonId: string, edgeId: string) {
  const c = s.consists.find((c) => c.vehicleIds.includes(wagonId))!;
  c.vehicleIds = c.vehicleIds.filter((id) => id !== wagonId);
  s.consists = s.consists.filter((x) => x.vehicleIds.length);
  const length = s.network.edges[edgeId].geometry.length;
  s.consists.push({
    ...c,
    id: `park-${wagonId}`,
    vehicleIds: [wagonId],
    path: [{ edgeId, direction: 1 }],
    head: length / 2,
    target: null,
    status: 'Abgestellt',
  });
}

function occupied(s: GameState) {
  return new Set(
    s.consists
      .filter((c) => c !== lok(s))
      .map((c) => locate(s.network, c.path, c.head).edgeId),
  );
}

describe('Übergabe fährt im automatischen Stellwerk selbst ins Übergabegleis', () => {
  for (const neighbourId of ['westhafen', 'lindenau'])
    it(`enters a free transfer track from ${neighbourId} past the occupied ones`, () => {
      const s = returning(neighbourId, 'automatic');
      run(s, () => !s.transfers.trips.length);
      expect(s.transfers.trips).toHaveLength(0);
      expect(TRACKS).toContain(track(s));
      expect(occupied(s).has(track(s))).toBe(false);
      expect(lok(s).status).toBe('Ziel erreicht');
      expect(validateSave(s)).toEqual(s);
    });

  it('takes another transfer track when the preferred one is occupied', () => {
    const clearG3 = (s: GameState) => {
      const c = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
      c.path = [{ edgeId: 'saw', direction: 1 }];
      c.head = s.network.edges.saw.geometry.length - 5;
    };
    const first = returning('westhafen', 'automatic');
    clearG3(first);
    run(first, () => !first.transfers.trips.length);
    const preferred = track(first);
    expect(['g3', 'g4']).toContain(preferred);
    const s = returning('westhafen', 'automatic');
    clearG3(s);
    park(s, 'wagen-01', preferred);
    run(s, () => !s.transfers.trips.length);
    expect(TRACKS).toContain(track(s));
    expect(track(s)).not.toBe(preferred);
  });

  it('waits before the home signal without a free transfer track and enters once one clears', () => {
    const s = returning('westhafen', 'automatic');
    TRACKS.forEach((edge, i) => park(s, `wagen-0${i + 1}`, edge));
    run(s, () => trip(s)?.waitReason === NO_ENTRY_TRACK);
    expect(trip(s).waitReason).toBe(NO_ENTRY_TRACK);
    for (let i = 0; i < 400; i++) tick(s);
    expect(['g0', 'g1', ...TRACKS]).not.toContain(track(s));
    const freed = s.consists.find((c) => c.id === 'park-wagen-03')!;
    freed.path = [{ edgeId: 'saw', direction: 1 }];
    freed.head = s.network.edges.saw.geometry.length - 20;
    run(s, () => !s.transfers.trips.length);
    expect(track(s)).toBe('g4');
  });

  it('keeps handing over at the home signal in manual mode', () => {
    const s = returning('lindenau', 'manual');
    run(s, () => s.lineBlocks.some((l) => l.offers.length > 0), 200);
    applyCommand(s, { type: 'grantDispatch', consistId: lok(s).id });
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: 'east',
      direction: 'inbound',
    });
    run(s, () => !s.transfers.trips.length);
    expect(lok(s).status).toMatch(/^Wartet vor Signal/);
    expect(['g0', 'g1', ...TRACKS]).not.toContain(track(s));
  });
});
