import type { Consist, GameState } from '../../src/shared/types';
import { automaticConsist } from '../../src/simulation/freight';
import { formationTracks } from '../../src/simulation/level-shunting';
import { ownVehicle } from '../../src/simulation/prices';
import { locate } from '../../src/simulation/track';

function onTransferTrack(s: GameState, c: Consist) {
  const { edgeId } = locate(s.network, c.path, c.head);
  return formationTracks(s).includes(edgeId);
}

function wagonsOnly(s: GameState, c: Consist) {
  return (
    !c.offstage &&
    !automaticConsist(s, c) &&
    c.vehicleIds.every((id) => s.vehicles[id].kind === 'wagon')
  );
}

function outbound(s: GameState, id: string) {
  const order = s.orders.find((o) => o.vehicleId === id);
  if (order) return order.phase === 'ready' && order.operation === 'load';
  return s.vehicles[id].load === 0 && !ownVehicle(s.vehicles[id]);
}

export function finishedGroups(s: GameState) {
  return s.consists.filter(
    (c) =>
      wagonsOnly(s, c) &&
      onTransferTrack(s, c) &&
      c.vehicleIds.every((id) => outbound(s, id)),
  );
}

export function loadedElsewhere(s: GameState) {
  const parked = new Set(finishedGroups(s).flatMap((c) => c.vehicleIds));
  return s.orders.some(
    (o) =>
      o.operation === 'load' &&
      o.phase === 'ready' &&
      !parked.has(o.vehicleId) &&
      s.consists.some((c) => !c.offstage && c.vehicleIds.includes(o.vehicleId)),
  );
}
