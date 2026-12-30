import { applyCommand, tick } from '../../src/simulation/engine';
import { startStation } from '../../src/simulation/district';
import { inspect, startWatch } from './faults';
import { createPlayer, note, play } from './player';
import { positions } from './standstill';
import { dayReport, startDiary, writeDiary } from './report';

const HOUR = 3600;
const MINUTE = 60;
const LOADING_ENDS = 17 * HOUR;

export function runDay(
  level: Parameters<typeof startStation>[0],
  locomotiveId: string,
  until = 21,
) {
  const s = startStation(level);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  s.paused = false;
  const player = createPlayer(s, locomotiveId);
  const watch = startWatch(s);
  const diary = startDiary(s);
  let next = s.time + MINUTE;
  let changedAt = s.time;
  let longestPause = 0;
  let seen = '';
  while (s.time < until * HOUR) {
    tick(s);
    play(s, player);
    if (s.time < next) continue;
    next += MINUTE;
    const known = watch.faults.size;
    inspect(s, player, watch);
    if (watch.faults.size > known)
      for (const text of [...watch.faults].slice(known))
        note(s, player, `FEHLER ${text}\n${positions(s).join('\n')}`);
    writeDiary(s, player, diary);
    if (player.lastProgress !== seen) changedAt = s.time;
    seen = player.lastProgress;
    if (s.time < LOADING_ENDS)
      longestPause = Math.max(longestPause, s.time - changedAt);
  }
  return {
    state: s,
    diary,
    faults: [...watch.faults],
    longestPause,
    notes: player.notes,
    report: dayReport(s, player, diary),
  };
}
