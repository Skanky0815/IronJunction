import type { GameState, Leg } from '../shared/types';
import { transitions } from './track';
import { buildPreparedRoute } from './prepared-routes';
// Follow only the currently connected rail; never plan or move a turnout here.
export function detectRoute(s: GameState, signalId: string) {
  const signal = s.network.signals.find((sig) => sig.id === signalId);
  if (!signal) return null;
  let leg: Leg = {
    edgeId: signal.position.edgeId,
    direction: signal.position.direction,
  };
  const visited = new Set<string>();
  const destinations = [
    'g1',
    'g2',
    'g3',
    'g4',
    'lead',
    'approachEast',
    'depot',
    'saw',
    'mine',
  ];
  for (let i = 0; i < Object.keys(s.network.edges).length; i++) {
    const next = transitions(s.network, leg);
    if (next.length !== 1) return null;
    leg = next[0];
    const key = leg.edgeId + leg.direction;
    if (visited.has(key)) return null;
    visited.add(key);
    if (destinations.includes(leg.edgeId)) {
      const length = s.network.edges[leg.edgeId].geometry.length;
      const distance =
        leg.edgeId === 'g1'
          ? 300
          : ['g2', 'g3', 'g4'].includes(leg.edgeId)
            ? leg.direction === 1
              ? 150
              : length - 150
            : leg.direction === 1
              ? length - 10
              : 10;
      try {
        return buildPreparedRoute(s, signalId, leg.edgeId, distance);
      } catch {
        return null;
      }
    }
  }
  return null;
}
export function detectedRoutes(s: GameState, interlockingId: string) {
  return s.network.signals
    .filter((sig) => sig.interlockingId === interlockingId)
    .flatMap((sig) => {
      const route = detectRoute(s, sig.id);
      return route ? [route] : [];
    });
}
