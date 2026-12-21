import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createGame } from '../../src/simulation/fixed-timetable';
import { dayTrains } from '../../src/simulation/timetable-preview';
import { stationOf } from '../../src/simulation/station-arrival';
import { REGULAR_SERVICES } from '../../src/simulation/day-end-services';

function fillStation(s: GameState) {
  const station = stationOf(s.network);
  const wagons = s.consists
    .filter((c) => !c.offstage)
    .flatMap((c) => c.vehicleIds)
    .filter((id) => s.vehicles[id].kind === 'wagon');
  station.trackIds.forEach((edgeId, i) => {
    const id = wagons[i];
    const c = s.consists.find((x) => x.vehicleIds.includes(id))!;
    c.vehicleIds = c.vehicleIds.filter((x) => x !== id);
    s.consists = s.consists.filter((x) => x.vehicleIds.length);
    s.consists.push({
      ...c,
      id: `voll-${i}`,
      vehicleIds: [id],
      path: [{ edgeId, direction: 1 }],
      head: s.network.edges[edgeId].geometry.length / 2,
      target: null,
      status: 'Abgestellt',
    });
  });
}

const known = (s: GameState) =>
  new Set([
    ...dayTrains(s).map((t) => t.number),
    ...s.timetable.entries.map((e) => e.number),
  ]);

describe('Fahrplan bei vollem Bahnhof', () => {
  it('lässt fällige Züge warten, ohne sie aus dem Fahrplan zu streichen', () => {
    const s = createGame();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    const stock = structuredClone(s.consists.filter((c) => !c.offstage));
    fillStation(s);
    const visits = REGULAR_SERVICES.map((k) => s[k]?.completedVisits);
    let before = known(s);
    for (let i = 1; i <= 20 * 5400; i++) {
      tick(s);
      if (i % (20 * 300)) continue;
      const now = known(s);
      for (const n of before) expect(now).toContain(n);
      before = now;
    }
    const train = s.passenger!;
    expect(train.phase).toBe('scheduled');
    expect(train.waitReason).toMatch(/Wartet beim Nachbarn.*belegt/);
    expect(
      s.lineBlocks
        .flatMap((l) => l.trains)
        .some((t) => t.consistId === train.consistId),
    ).toBe(false);
    expect(REGULAR_SERVICES.map((k) => s[k]?.completedVisits)).toEqual(visits);
    s.consists = [...s.consists.filter((c) => c.offstage), ...stock];
    for (let i = 0; i < 20 * 5400 && train.phase === 'scheduled'; i++) tick(s);
    expect(train.phase).not.toBe('scheduled');
  }, 120_000);
});
