import { startStation } from '../../simulation/district';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'westhafen-umlauf',
  title: { name: 'Westhafen', kind: 'Lokumlauf · P3 und U1' },
  build() {
    const s = startStation('westhafen');
    const run = s.scheduledRuns![0];
    const c = s.consists.find((x) => x.id === run.consistId)!;
    const stop = s.network.stopMarkers.find((x) => x.id === 'H-P3')!.position;
    delete c.offstage;
    c.path = [{ edgeId: stop.edgeId, direction: stop.direction }];
    c.head = s.network.edges.p3.geometry.length - stop.distance;
    c.train = { category: 'P', number: run.number };
    c.status = 'Endstation Westhafen · Ausstieg';
    s.time = run.arrival + 45;
    run.phase = 'unloading';
    run.ready = s.time + 10;
    return s;
  },
};
