import { passengerSiding } from './passenger-storage';
import { portalStart } from './station-routes';
import { routeTo } from './track';
import type { GameState, Network } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import type { OperatingRun } from './operating-runs';
import { portalById, travelOf } from './portals';
import { manualExitPortal, serviceEntry, serviceExit } from './service-portals';
import { transferPortal, transferExit } from './freight-phases';
import { jobForConsist } from './level-services';
import { platformHalt } from './run-plan';
import { stateLevel } from '../levels/catalog';

export function runEnds(s: GameState, t: OperatingRun) {
  const n = s.network;
  if (t.kind === 'manual')
    return {
      entry: portalById(n, t.guide.portal),
      exit: manualExitPortal(n, t.guide),
    };
  if (t.kind === 'transfer')
    return { entry: transferPortal(s), exit: transferExit(s) };
  if (t.kind === 'slot')
    return {
      entry: portalById(n, t.run.entry),
      exit: portalById(n, t.run.exit),
    };
  const direction = travelOf(t.run.direction);
  return {
    entry: serviceEntry(n, t.service, direction),
    exit: serviceExit(n, t.service, direction),
  };
}
export function operation(s: GameState, t: OperatingRun) {
  if (t.kind === 'manual') return 'manual';
  if (t.kind === 'transfer') return 'transfer';
  if (t.kind === 'slot') return slotOperation(s, t.run);
  if (t.kind === 'dispatch' && 'siding' in t.run && t.run.siding)
    return 'overtake';
  return platformHalt(s.network, t.service) ? 'stop' : 'pass';
}
export function scheduledPlatform(
  n: Network,
  r: Pick<ScheduledRun, 'entry' | 'track'>,
) {
  const markers = n.stopMarkers.filter(
    (m) => m.position.edgeId === r.track && m.kind === 'stop' && m.platform,
  );
  const start = portalStart(portalById(n, r.entry));
  if (markers.length === 1) return markers[0].position;
  const marker = markers.find(
    ({ position: p }) =>
      routeTo(n, start, p.edgeId, p.distance, true)?.legs.at(-1)?.direction ===
      p.direction,
  );
  if (!marker) throw Error('Fehlender Bahnsteighalt auf ' + r.track);
  return marker.position;
}

export function slotOperation(s: GameState, r: ScheduledRun) {
  if (s.region)
    return r.returnNumber || (r.terminates && passengerSiding(s, r))
      ? 'turn'
      : 'stop';
  const job = jobForConsist(stateLevel(s)!, r.service, r.consistId);
  if (!job || job.kind === 'manual' || job.kind === 'dispatch')
    throw Error('Fehlender Zugdienst ' + r.consistId);
  return r.counter ? 'stop' : job.kind;
}
