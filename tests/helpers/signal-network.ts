import { expect } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { signalScene } from '../../src/test-levels/kit-signals';
import { applyCommand, tick } from '../../src/simulation/engine';
export function signalNetwork(
  direction: 1 | -1,
  obstacle?: 'target' | 'switch',
) {
  const { s, c, main, ground, track, side, point, box, at } = signalScene(
    direction,
    obstacle,
  );
  const pull = (signalId: string, enabled = true) =>
    applyCommand(s, { type: 'signal', signalId, enabled });
  const lock = () =>
    applyCommand(s, {
      type: 'lockDetectedRoute',
      signalId: main,
      expectedEdgeId: track,
    });
  const drive = () =>
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: track,
      distance: at(track, 160).distance,
    });
  return { s, c, main, ground, track, side, point, box, lock, pull, drive, at };
}

export function advanceTo(s: GameState, done: () => boolean, limit = 4000) {
  const c = s.consists[0];
  const trace: string[] = [];
  for (let i = 0; i < limit && !done(); i++) {
    const head = c.head;
    tick(s);
    if (c.head < head - 1e-6 || c.head - head > 1)
      throw Error('Positionssprung');
    const status = [
      c.status,
      c.signalWait?.signalId,
      c.stopReason,
      s.preparedRoutes[0]?.usedBy,
    ].join('/');
    if (!trace.at(-1)?.endsWith(status))
      trace.push(`${i} ${c.head} ${c.speed} ${status}`);
  }
  expect(
    done(),
    trace.slice(-10).join('\n') + ' ' + s.events.at(-1)?.message,
  ).toBe(true);
}
