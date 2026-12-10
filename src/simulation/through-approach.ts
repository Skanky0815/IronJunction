import type { Consist } from '../shared/types';
import { locate, routeTo } from './track';
import { trafficQuiet } from './traffic';
import { homeSignalId, throughHomeStop } from './through-routes';
import type { Run } from './through-run';
import { automaticDispatch } from './dispatcher';

export function approachHome({ s, service, t }: Run, c: Consist) {
  if (!automaticDispatch(s) || c.offstage || c.target !== null) return;
  const stop = throughHomeStop(s, service, t);
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, stop.edgeId, stop.distance);
  if (!route || route.distance < 1) return;
  const goal = c.journey ?? stop;
  if (trafficQuiet(s, { type: 'move', consistId: c.id, ...stop })) return;
  if (c.target === null || c.stopReason === 'occupied') return;
  const signalId = homeSignalId(s.network, service, t.direction);
  c.signalWait = { signalId, edgeId: goal.edgeId, distance: goal.distance };
  c.stopReason = 'signal';
}
