import { expect, it } from 'vitest';
import { level } from '../../src/test-levels/levels/westhafen-grossbetrieb';
import { lockedSwitches } from '../../src/simulation/signalling-conflicts';
import { switchLockReason } from '../../src/simulation/signalling';

it('matches individual switch locks across all Westhafen tracks including fouling and flank protection', () => {
  const s = level.build();
  const compare = () =>
    expect(lockedSwitches(s)).toEqual(
      s.network.switches.filter((sw) => switchLockReason(s, sw.id)),
    );
  compare();
  const train = s.consists.find((c) => c.id === 'r1')!;
  train.head =
    train.vehicleIds.reduce((total, id) => total + s.vehicles[id].length, 0) +
    1;
  const [a, b] = s.network.switches;
  const lock = (sw: typeof a) => ({
    switchId: sw.id,
    branch: sw.active,
    releaseAt: 20,
  });
  s.reservations.push({
    id: 'test',
    consistId: train.id,
    released: false,
    mode: 'shunt',
    phase: 'set',
    start: 0,
    headAtStart: 0,
    end: 20,
    sections: [],
    signals: [],
    crossings: [],
    switches: [lock(a)],
    flankSwitches: [lock(b)],
    flankSignals: [],
  });
  compare();
  expect(lockedSwitches(s).map((sw) => sw.id)).toEqual(
    expect.arrayContaining([a.id, b.id, 'W52']),
  );
});
