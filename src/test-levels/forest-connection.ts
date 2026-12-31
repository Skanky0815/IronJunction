import { startStation } from '../simulation/district';
import { nextRun } from '../simulation/scheduled-plan';
import { startForestRegion } from '../simulation/regional-forest';

function connection(delay: number) {
  const s = startStation('lindenau');
  const tal = s.scheduledRuns!.find((r) => r.consistId === 'tal')!;
  const forest = s.scheduledRuns!.find((r) => r.consistId === 'wald')!;
  nextRun(
    s,
    s.consists.find((c) => c.id === tal.consistId)!,
    tal,
  );
  s.time = Math.min(tal.due, forest.due);
  tal.ready = tal.due + delay;
  s.interlockingMode = 'automatic';
  s.speed = 32;
  s.paused = false;
  return s;
}

const delays = new Map([
  ['region-waldbahn', 0],
  ['region-talbahn', 0],
  ['region-waldbahn-wende', 0],
  ['region-waldbahn-spaet', 240],
  ['region-waldbahn-verpasst', 600],
]);
export function isForestScene(id: string) {
  return delays.has(id);
}

export function forestPreview(id: string) {
  const delay = delays.get(id);
  if (delay === undefined) return;
  return startForestRegion(
    connection(delay),
    id === 'region-waldbahn-wende',
    id === 'region-talbahn',
  );
}
