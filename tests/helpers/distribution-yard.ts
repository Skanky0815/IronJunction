import type { GameState } from '../../src/shared/types';
import { tick } from '../../src/simulation/engine';
import { level } from '../../src/test-levels/levels/westhafen-verteiler';
import { parked } from '../../src/test-levels/kit';

export const ENGINE = 'streckenlok';
export const VAN = 'verteiler-60300';
export const COAL = [
  'verteiler-60305',
  'verteiler-60304',
  'verteiler-60310',
  'verteiler-60301',
];
const SHUNTER = 'hafen-t16';

type Layout = {
  track?: string;
  shunter?: [string, number];
  wagonIds?: string[];
  occupied?: string[];
};

export function readyTrain({
  track = 'g2',
  shunter = ['ha', 100],
  wagonIds = [VAN, ...COAL],
  occupied = [],
}: Layout = {}) {
  const s = level.build();
  s.interlockingMode = 'automatic';
  s.paused = false;
  const engine = s.consists.find((c) => c.vehicleIds.includes(SHUNTER))!;
  const rest = engine.vehicleIds.filter(
    (id) => id !== SHUNTER && !wagonIds.includes(id),
  );
  engine.vehicleIds = [SHUNTER];
  engine.path = [{ edgeId: shunter[0], direction: 1 }];
  engine.head = shunter[1];
  const single = occupied.map((edgeId) =>
    parked(`einzel-${edgeId}`, rest.splice(0, 1), edgeId, 200, 'Abgestellt'),
  );
  s.consists.push(
    parked('rest', rest, 'g4', 300, 'Abgestellt'),
    parked('zug', wagonIds, track, 300, 'Abgestellt'),
    ...single,
  );
  return s;
}

export const lineJob = (s: GameState) => s.transfers.lineEngines!.jobs[0];
export const lineTrain = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes(ENGINE))!;

export function runFor(s: GameState, done: () => boolean, minutes: number) {
  const end = s.time + minutes * 60;
  while (!done() && s.time < end) tick(s);
  return done();
}
