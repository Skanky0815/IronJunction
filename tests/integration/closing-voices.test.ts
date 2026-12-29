import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { closesForDay } from '../../src/simulation/closing-voices';
import { validateSave } from '../../src/persistence/save';
import { voiceText } from '../../src/shared/voice-lines';
import { sawHead } from '../helpers/saw-zone';

const HOUR = 3600;

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}
const closings = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'closing-time');
const who = (s: GameState) => closings(s).map((e) => e.radio!.targets[0]);

function before(hour: number) {
  const s = createWorld();
  s.time = hour * HOUR - 2;
  return s;
}

describe('Feierabendmeldung der Anschlüsse', () => {
  it.each([
    { hour: 15, sites: ['bw'], speakers: ['maenne-schulze'] },
    { hour: 16, sites: ['saw'], speakers: ['willi-boettcher'] },
    {
      hour: 17,
      sites: ['mine', 'goodsShed', 'freeRamp'],
      speakers: ['emil-kroll', 'paul-ebert', 'frieda-noack'],
    },
  ])(
    'meldet den Ladeschluss um $hour Uhr genau einmal',
    ({ hour, sites, speakers }) => {
      const s = before(hour);
      run(s, 4);
      expect(who(s)).toEqual(sites.map((id) => ({ kind: 'industry', id })));
      expect(closings(s).map((e) => e.radio!.speaker)).toEqual(speakers);
      run(s, 60);
      expect(closings(s)).toHaveLength(sites.length);
    },
  );

  it.each([12, 14, 18, 19, 20, 21, 22, 23])(
    'bleibt um %i Uhr still',
    (hour) => {
      const s = before(hour);
      run(s, 4);
      expect(closings(s)).toHaveLength(0);
    },
  );

  it('only mentions remaining wagons when some wait in the zone', () => {
    const quiet = before(16);
    run(quiet, 4);
    const line = closings(quiet)[0].radio!.line!;
    expect(line.vars.count).toBe('0');
    expect(voiceText(line, 'willi-boettcher', 'falkenried')).toBe(
      'Hier is für heute Schluss.',
    );
    const busy = createWorld();
    const c = busy.consists.find((x) => x.vehicleIds.includes('wagen-04'))!;
    c.path = [{ edgeId: 'saw', direction: 1 }];
    c.head = sawHead(busy);
    run(busy, 1);
    busy.time = 16 * HOUR - 2;
    run(busy, 4);
    const sawLine = closings(busy)[0].radio!.line!;
    expect(sawLine.vars.count).toBe('3');
    expect(voiceText(sawLine, 'willi-boettcher', 'falkenried')).toBe(
      'Hier is für heute Schluss. Die drei restlichen Wagen nehm wa morgen ran.',
    );
  });

  it('stays silent after loading a closed state and skips nights jumped by day end', () => {
    const s = before(16);
    run(s, 4);
    const loaded = validateSave(structuredClone(s));
    run(loaded, 30);
    expect(closings(loaded)).toHaveLength(1);
    const fresh = createWorld();
    fresh.time = 21 * HOUR;
    run(fresh, 5);
    expect(closings(fresh)).toHaveLength(0);
  });

  it('ignores a pause in the hours that reopens the same day', () => {
    const hours: [number, number][] = [
      [6, 12],
      [13, 20],
    ];
    expect(closesForDay(hours, 12 * HOUR - 1, 12 * HOUR)).toBe(false);
    expect(closesForDay(hours, 20 * HOUR - 1, 20 * HOUR)).toBe(true);
  });
});
