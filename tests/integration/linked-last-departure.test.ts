import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { selectPair } from '../../src/levels/network/linked-pair';
import { linkedSession } from '../helpers/linked-session';
import { stationOf } from '../helpers/linked';
import { variableDispatch } from '../../src/simulation/special-trains';
import { DAY } from '../../src/simulation/service-day';

function situation() {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'falkenried').state;
  s.time = DAY + 19 * 3600 + 45 * 60;
  const g = s.goods!;
  g.nextDue = DAY + 20 * 3600 + 45 * 60;
  g.direction = 'westbound';
  s.consists.find((c) => c.id === g.consistId)!.train = {
    category: 'Dg',
    number: 6708,
  };
  return { s, g };
}

it('plant den Sonderzug vor der letzten gekoppelten Ausfahrt ohne deren Sollzeit zu ändern', () => {
  const { s, g } = situation();
  const due = g.nextDue + 66;
  expect(variableDispatch(s, 'special', 'west', due)).toBe(g.nextDue - 600);
  expect(variableDispatch(s, 'special', 'east', due)).toBe(due);
  expect(g.nextDue).toBe(due - 66);
  expect(variableDispatch(s, 'special', 'west', due + DAY)).toBe(due + DAY);
  g.enabled = false;
  expect(variableDispatch(s, 'special', 'west', due)).toBe(due);
});

it('übernimmt abweichende Überholfenster und wahrt den Ankündigungsvorlauf', () => {
  const { s, g } = situation();
  const level = levelData('falkenried');
  const original = level.overtaking;
  try {
    level.overtaking = { goods: { priority: ['special'], windowSeconds: 420 } };
    g.nextDue -= 600;
    const due = g.nextDue + 60;
    const slot = () => variableDispatch(s, 'special', 'west', due);
    expect(slot()).toBe(g.nextDue - 420);
    g.interval = 1200;
    expect(slot()).toBe(due);
    g.interval = 7200;
    s.time = g.nextDue - 420 - 899;
    expect(slot()).toBe(due);
  } finally {
    level.overtaking = original;
  }
});

it('überspringt weder gesperrte Zeitfenster noch bereits laufende Züge', () => {
  const { s, g } = situation();
  s.time = DAY + 18 * 3600;
  g.nextDue = DAY + 19 * 3600 + 40 * 60;
  const due = g.nextDue + 60;
  expect(variableDispatch(s, 'special', 'west', due)).toBe(due);
  g.nextDue += 1800;
  g.phase = 'passing';
  expect(variableDispatch(s, 'special', 'west', g.nextDue)).toBe(g.nextDue);
});
