import type { Consist, GameState } from '../shared/types';
import { stationArrival, stationOf } from './station-arrival';
import { preparePwTurn } from './freight-pw-route';
import { transferPortal, freightWaiting, freightWho } from './freight-phases';
import { approachSignal } from './traffic';
import { homeSignalOf } from './line-blocks';
import { homeStop } from './station-stops';
import { locate } from './track';

function awaitEntry(s: GameState, c: Consist) {
  const portal = transferPortal(s);
  const stop = homeStop(s.network, portal);
  const front = locate(s.network, c.path, c.head);
  if (
    front.edgeId !== stop.edgeId ||
    Math.abs(front.distance - stop.distance) > 0.1
  )
    approachSignal(
      s,
      c,
      s.freight!,
      freightWho(s),
      homeSignalOf(s.network, portal),
    );
  else freightWaiting(s, 'Einfahrfahrstraße in den Bahnhof vorbereiten.');
}

export function pwArrivalStop(s: GameState, c: Consist) {
  const f = s.freight!;
  if (f.pwArrivalStop) return f.pwArrivalStop;
  const station = stationOf(s.network, f.stationId);
  const marker = stationArrival(s, c, station, station.trackIds);
  if (!marker) {
    if (s.interlockingMode === 'manual') awaitEntry(s, c);
    else freightWaiting(s, 'Kein freies geeignetes Bahnhofsgleis.');
    return;
  }
  if (!preparePwTurn(s, c, marker.position.edgeId)) {
    freightWaiting(
      s,
      'Zwei freie Bahnhofsgleise zum Umfahren des Pw benötigt.',
    );
    return;
  }
  const { edgeId, distance } = marker.position;
  return { edgeId, distance };
}
