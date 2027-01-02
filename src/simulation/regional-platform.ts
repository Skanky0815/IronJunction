import type { Consist, GameState, Network } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { portalById } from './portals';
import { portalStart } from './station-routes';
import { stationOf, stationTrackFree } from './station-arrival';
import { markerFits, reachesExit } from './train-goals';
import { routeTo } from './track';
import { stopBoard } from './stop-markers';

export function regionalStop(r: ScheduledRun) {
  return (
    !!r.counter ||
    !!r.terminates ||
    !!r.returnNumber ||
    r.arrival !== r.departure
  );
}

export function regionalPlatform(n: Network, r: ScheduledRun, track: string) {
  if (!stationOf(n).trackIds.includes(track)) return;
  const from = portalStart(portalById(n, r.entry));
  const direction = routeTo(n, from, track, 0, true)?.legs.at(-1)?.direction;
  if (!direction) return;
  const marker = stopBoard(n, track, direction, ['stop']);
  if (!marker?.platform) return;
  const at = marker.position;
  if (r.terminates) return at;
  const exit = portalById(n, r.exit).position;
  const reverse = r.counter || r.returnNumber;
  const depart = reverse
    ? { ...at, direction: direction === 1 ? (-1 as const) : (1 as const) }
    : at;
  return reachesExit(n, depart, exit) ? at : undefined;
}

export function assignedPlatform(
  s: GameState,
  c: Consist,
  r: ScheduledRun,
  track: string,
) {
  const at = regionalPlatform(s.network, r, track);
  return at && markerFits(s, c, at) ? at : undefined;
}

export function terminalHold(s: GameState, c: Consist) {
  if (!s.region) return null;
  const r = s.scheduledRuns?.find((t) => t.consistId === c.id);
  if (!r?.returnNumber || r.entry !== r.exit) return null;
  const occupied = s.scheduledRuns!.filter(
    (t) =>
      t !== r &&
      t.exit === r.entry &&
      ['arriving', 'unloading', 'preparing', 'boarding', 'departing'].includes(
        t.phase,
      ),
  );
  if (!occupied.length) return null;
  const available = stationOf(s.network).trackIds.some(
    (track) =>
      !occupied.some((t) => t.track === track) &&
      assignedPlatform(s, c, r, track),
  );
  return available ? null : 'Bahnsteig für die Rückfahrt noch belegt.';
}

export function automaticPlatform(s: GameState, c: Consist, r: ScheduledRun) {
  if (
    !s.region ||
    s.interlockingMode !== 'automatic' ||
    !c.offstage ||
    !regionalStop(r)
  )
    return;
  const tracks = stationOf(s.network).trackIds;
  for (const id of new Set([r.track, ...tracks])) {
    const at = assignedPlatform(s, c, r, id);
    if (!at || !stationTrackFree(s, c, id)) continue;
    if (
      s.scheduledRuns?.some(
        (other) =>
          other !== r && other.phase === 'arriving' && other.track === id,
      )
    )
      continue;
    return at;
  }
}
