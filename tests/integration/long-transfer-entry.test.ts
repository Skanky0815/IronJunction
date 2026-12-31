import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { consistLength, locate } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling';
import { stationLimits } from '../../src/simulation/station-limits';
import { validateSave } from '../../src/persistence/save';
import { setRoute } from '../helpers/manual-routes';

const TRACKS = ['g2', 'g3', 'g4'] as const;
const SIDINGS = ['mineSiding', 'sawLogs'];
const RAW_LIMIT = 70;

const train = (s: GameState) =>
  s.consists.find((c) => c.id === s.freight!.consistId)!;

function run(s: GameState, done: () => boolean, limit = 80000) {
  for (let i = 0; i < limit && !done(); i++) tick(s);
}

function arriving() {
  const s = loadingWorld();
  const parked = s.consists.filter((c) =>
    TRACKS.some((id) => id === c.path[0].edgeId),
  );
  parked.forEach((c, i) => {
    c.path = [{ edgeId: SIDINGS[i], direction: 1 }];
    c.head = s.network.edges[SIDINGS[i]].geometry.length - 20;
  });
  applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
  applyCommand(s, { type: 'requestFreight' });
  run(s, () => s.lineBlocks.some((l) => l.offers.length > 0));
  applyCommand(s, { type: 'grantDispatch', consistId: train(s).id });
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'inbound',
  });
  run(s, () => !train(s).offstage);
  return s;
}

function expectDelivered(s: GameState, edgeId: string, wagons: string[]) {
  run(s, () => s.freight!.phase === 'clearingWest');
  expect(s.freight!.phase, s.freight!.waitReason).toBe('clearingWest');
  expect(s.freight!.stop!.edgeId).toBe(edgeId);
  const group = s.consists.find((c) => c.vehicleIds.includes(wagons[0]))!;
  expect(group.vehicleIds).toEqual(wagons);
  const { low, high } = stationLimits(s.network, edgeId);
  const head = locate(s.network, group.path, group.head).distance;
  const tail = head + consistLength(s, group);
  expect(head).toBeGreaterThanOrEqual(low);
  expect(tail).toBeLessThanOrEqual(high);
}

for (const edgeId of TRACKS)
  it.each(['vor Annäherung', 'nach dem Halt'])(
    `fährt mit langer Übergabe aus Lindenau nach ${edgeId}, Freigabe %s`,
    (when) => {
      const s = arriving();
      const wagons = [...s.freight!.incomingIds];
      expect(consistLength(s, train(s))).toBeGreaterThan(RAW_LIMIT);
      if (when === 'nach dem Halt') {
        run(s, () => s.freight!.phase === 'atSignal' && train(s).speed === 0);
        expect(signalAspect(s, 'N')).toBe('halt');
      }
      expect(setRoute(s, 'N', edgeId)).toBe(true);
      expect(signalAspect(s, 'N')).toBe('diverging');
      expectDelivered(s, edgeId, wagons);
      expect(validateSave(s)).toEqual(s);
    },
  );

it('nennt ein zu kurzes Gleis als Wartegrund', () => {
  const s = arriving();
  run(s, () => s.freight!.phase === 'atSignal' && train(s).speed === 0);
  s.vehicles[train(s).vehicleIds.at(-1)!].length = 500;
  expect(setRoute(s, 'N', 'g2')).toBe(true);
  for (let i = 0; i < 400; i++) tick(s);
  expect(s.freight!.waitReason).toBe('Gleis 3 ist zu kurz für den Zug.');
  expect(train(s).speed).toBe(0);
});
