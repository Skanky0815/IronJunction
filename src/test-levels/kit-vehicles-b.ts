import { applyCommand, tick } from '../simulation/engine';
import { deliverPurchases } from '../simulation/procurement';
import { bufferStop } from '../simulation/world-stop-markers';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from './kit';
import type { GameState, Vehicle } from '../shared/types';

export const SIDING = 'gleis';

export function siding(length: number) {
  const west = { x: 0, y: 0 },
    east = { x: length, y: 0 };
  const network = levelNetwork({ west, east }, [
    {
      id: SIDING,
      name: 'Testgleis · Abstellgleis',
      from: 'west',
      to: 'east',
      segments: straight(west, east),
    },
  ]);
  network.stopMarkers = [bufferStop(network, SIDING, 'Prellbock Ost')];
  return network;
}

export function delivered(s: GameState, models: string[]) {
  for (const model of models) applyCommand(s, { type: 'buyVehicle', model });
  const ids = deliverPurchases(s, 1, 0, Infinity);
  if (ids.length !== models.length)
    throw Error(`Nur ${ids.length} von ${models.length} Fahrzeugen geliefert.`);
  return ids;
}

export type Motion = 'geschoben' | 'gezogen' | 'halt' | 'zug';

const CREW = ['lok-01', 'wagen-01'];

export function personnelState(motion: Motion) {
  const fleet = falkenriedFleet();
  const s = levelState(siding(300), fleetVehicles(fleet, CREW), []);
  s.vehicles['wagen-04'] = fleet['wagen-04'];
  const [sml] = delivered(s, ['Sml (Ru) · Rungenwagen']);
  const train = [...CREW, sml, 'wagen-04'];
  s.consists = [parked('c1', train, SIDING, 195, 'Bereit')];
  move(s, motion);
  return withLocalOrders(s);
}

function move(s: GameState, motion: Motion) {
  const consistId = 'c1';
  if (motion !== 'gezogen') applyCommand(s, { type: 'reverse', consistId });
  if (motion === 'zug')
    applyCommand(s, { type: 'movementMode', consistId, mode: 'train' });
  if (motion === 'halt') return;
  const distance = motion === 'gezogen' ? 230 : 100;
  applyCommand(s, { type: 'driveTo', consistId, edgeId: SIDING, distance });
  s.paused = false;
  for (let i = 0; i < 20; i++) tick(s);
  s.paused = true;
}

export function withLocalOrders(s: GameState) {
  s.orders = s.orders.filter(
    (o) =>
      o.phase === 'ready' || o.phase === 'collected' || s.network.edges[o.site],
  );
  return s;
}

export function fleetVehicles(fleet: Record<string, Vehicle>, ids: string[]) {
  return ids.map((id) => fleet[id]);
}
