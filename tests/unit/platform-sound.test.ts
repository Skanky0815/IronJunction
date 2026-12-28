import { describe, expect, it } from 'vitest';
import { vehiclePoses } from '../../src/simulation/track';
import { level } from '../../src/test-levels/levels/hoerprobe-bahnsteig';
import { platformCues } from '../../src/ui/sound/platform-hearing';

function at(seconds: number) {
  const state = level.build();
  state.paused = false;
  state.time += seconds;
  state.passenger!.dwellRemaining -= seconds;
  return state;
}

describe('Bahnsteiggeräusche', () => {
  it('öffnet die Abteiltüren versetzt und schlägt sie erst beim Schließen zu', () => {
    const start = at(0);
    const first = at(0.5);
    const open = at(2.5);
    const poses = vehiclePoses(open);
    const early = platformCues(start, first, poses);
    const later = platformCues(first, open, poses);
    expect(early.length).toBeGreaterThan(0);
    expect(later.length).toBeGreaterThan(0);
    expect([...early, ...later].every((c) => c.name === 'coachOpen')).toBe(
      true,
    );
    const end = at(5);
    end.consists.find((c) => c.id === end.passenger!.consistId)!.doorHold =
      end.time;
    const closing = platformCues(open, end, poses);
    expect(closing.map((c) => c.name)).toEqual(
      [...early, ...later].map(() => 'coachShut'),
    );
    expect(platformCues(end, end, poses)).toEqual([]);
  });

  it.each([
    [3, 'steps'],
    [12, 'case'],
    [23, 'trolley'],
  ] as const)('spielt bei Sekunde %i einmal %s', (time, name) => {
    const before = at(time === 3 ? 2.5 : time - 2);
    const now = at(time);
    const poses = vehiclePoses(now);
    expect(platformCues(before, now, poses).map((c) => c.name)).toEqual([name]);
    expect(platformCues(now, now, poses)).toEqual([]);
    expect(platformCues(before, now, [])).toEqual([]);
    expect(platformCues(now, before, poses)).toEqual([]);
  });
});
