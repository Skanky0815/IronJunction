import { startRegion } from '../../src/simulation/region-start';
import { coupleNow } from '../../src/simulation/engine-coupling';
import { consistLength } from '../../src/simulation/track';

export function preparedPassenger(number: number) {
  const s = startRegion('westhafen');
  const r = s.scheduledRuns!.find((x) => x.number === number)!;
  const c = s.consists.find((x) => x.id === r.consistId)!;
  const cars = s.consists.find((x) => x.id === r.coachId)!;
  c.path = [{ edgeId: r.track, direction: 1 }];
  cars.path = structuredClone(c.path);
  c.head = 184;
  cars.head = c.head - consistLength(s, c);
  coupleNow(s, c, 'rear');
  return { s, r, c };
}
