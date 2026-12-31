import { regularSlot } from '../simulation/district-plan';
import { expressScene } from './express-scenes';
import { duty } from '../simulation/level-services';
import {
  startExpressRegion,
  type ExpressRegion,
} from '../simulation/regional-express';
import { scheduledPlatform } from '../simulation/run-intent';
import { nextRun, registerRun } from '../simulation/scheduled-plan';

function occupyPlatform({ source, target }: ExpressRegion) {
  const { state } = target;
  registerRun(state, duty(state, 'stop', 'rapid')!);
  const run = state.scheduledRuns!.find((r) => r.service === 'rapid')!;
  const c = state.consists.find((c) => c.id === run.consistId)!;
  const { interval } = regularSlot(state, 'rapid', c.id);
  while (run.slot + (run.exit === target.exit ? 2 : 1) * interval <= state.time)
    nextRun(state, c, run);
  if (run.exit !== target.exit || run.track !== target.run.track)
    throw Error('Unpassender Schnellzug.');
  const p = scheduledPlatform(state.network, run);
  delete c.offstage;
  c.train = { category: 'S', number: run.number };
  c.path = [{ edgeId: p.edgeId, direction: p.direction }];
  c.head = p.distance;
  c.status = 'Fahrgastwechsel';
  run.phase = 'boarding';
  run.ready = source.run.departure + 240;
  run.arrivals[run.slot] = state.time;
  run.stops[run.slot] = run.track;
}

export function regionalPreview(id: string) {
  const scene = expressScene(id);
  if (!scene) return;
  const region = startExpressRegion(
    scene.west ? 'west' : 'east',
    scene.districts,
  );
  if (scene.occupied) occupyPlatform(region);
  region.source.state.speed = 64;
  return region;
}
