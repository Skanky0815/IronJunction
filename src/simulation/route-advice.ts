import { regionalPlatform } from './regional-platform';
import { platformHalt } from './run-plan';
import { regularRun } from './operating-runs';
import { duty } from './level-services';
import type {
  Consist,
  GameState,
  PreparedRoute,
  TrackPosition,
} from '../shared/types';
import { locate, routeTo } from './track';
import { driverCall, radio, voiced } from './radio';
import { trainLabel } from './train-numbers';
import { stopBoard } from './stop-markers';
import { serviceExit } from './service-portals';
import { portalById, travelOf } from './portals';
import { markerFits, reachesExit } from './train-goals';
import { voiceText } from '../shared/voice-lines';

function incoming(s: GameState, c: Consist) {
  if (!c.train || c.offstage || c.movementMode !== 'train') return;
  const active = regularRun(s, c.id);
  if (!active) return;
  const { run: t, service } = active;
  if (
    !['approaching', 'atSignal', 'arriving', 'passing', 'entering'].includes(
      t.phase,
    )
  )
    return;
  if ('exit' in t) {
    if (s.region) return { platform: true, regional: t };
    const turns = duty(s, 'turn', service, t.consistId);
    return {
      platform: !!turns || !!duty(s, 'stop', service, t.consistId),
      exit: turns ? null : portalById(s.network, t.exit).position,
      terminal: turns?.track,
    };
  }
  return {
    platform: platformHalt(s.network, service),
    exit: serviceExit(s.network, service, travelOf(t.direction)).position,
    terminal: undefined,
  };
}

function approach(s: GameState, c: Consist, signal: TrackPosition) {
  const order = incoming(s, c);
  if (!order) return [];
  const front = locate(s.network, c.path, c.head);
  const path = routeTo(s.network, front, signal.edgeId, signal.distance);
  if (!path || path.legs.at(-1)?.direction !== signal.direction) return [];
  return [{ c, order, distance: path.distance }];
}

function advice(s: GameState, p: PreparedRoute) {
  const station = s.network.stations?.find((st) =>
    st.trackIds.includes(p.edgeId),
  );
  if (!station || p.usedBy || p.reservation.mode !== 'train') return;
  const signal = s.network.signals.find((sig) => sig.id === p.signalId)!;
  const first = s.consists
    .flatMap((c) => approach(s, c, signal.position))
    .sort((a, b) => a.distance - b.distance)[0];
  if (!first) return;
  const { c, order } = first;
  const direction = p.path.at(-1)!.direction;
  const marker = stopBoard(s.network, p.edgeId, direction, ['stop']);
  const at = { edgeId: p.edgeId, distance: p.distance, direction };
  const stop = order.platform && marker ? marker.position : at;
  let reason;
  if (order.platform && !marker?.platform) reason = 'platform';
  else if (
    order.regional
      ? regionalPlatform(s.network, order.regional, p.edgeId)?.direction !==
        direction
      : order.exit
        ? !reachesExit(s.network, at, order.exit)
        : order.terminal !== at.edgeId
  )
    reason = 'exit';
  else if (!markerFits(s, c, stop)) reason = 'length';
  if (reason) return { c, reason, station: station.name };
}

export function warnRoute(s: GameState, p: PreparedRoute, arriving?: Consist) {
  if (s.interlockingMode !== 'manual') return;
  const issue = advice(s, p);
  if (!issue || (arriving && issue.c !== arriving)) return;
  const { c, reason, station } = issue;
  const track = s.network.edges[p.edgeId].name.split(' · ')[0];
  const call = voiced(
    driverCall(s, c, [{ kind: 'signal', id: p.signalId }]),
    'route-mismatch',
    {
      train: trainLabel(c.train),
      track,
      station,
      reason,
    },
  );
  radio(s, call, voiceText(call.line, call.speaker, 'standard')!, 'warning');
}

export function warnOnEntry(s: GameState, c: Consist) {
  for (const p of s.preparedRoutes) warnRoute(s, p, c);
}
