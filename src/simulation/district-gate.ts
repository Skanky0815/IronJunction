import type { GameState, Consist } from '../shared/types';
export function inboundMovement(s: GameState, service: string) {
  return s.district?.journeys.find(
    (j) =>
      j.service === service &&
      j.receiver !== s.counterPassenger?.consistId &&
      j.from !== s.district!.station &&
      j.arrived === undefined,
  );
}

export function awaitingTransfer(s: GameState, c: Consist) {
  if (s.district?.station !== 'falkenried') return false;
  if (c.id === s.counterPassenger?.consistId)
    return !s.district.journeys.some(
      (j) => j.receiver === c.id && j.arrived === undefined,
    );
  for (const service of [
    'passenger',
    'express',
    'rapid',
    'goods',
    'special',
  ] as const) {
    const t = s[service];
    if (t?.consistId === c.id && t.direction === 'eastbound')
      return !inboundMovement(s, service);
  }
  return false;
}
