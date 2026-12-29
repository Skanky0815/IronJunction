import {
  railJoints,
  type RailJoint,
} from '../../rendering/tracks/map-rail-joints';
import { networkMemo } from '../../rendering/tracks/track3d/track3d-network-memo';
import type { Consist, GameState, Network, Vehicle } from '../../shared/types';
import { COUPLER_GAP, locate } from '../../simulation/track';
import { axlesOf } from './rolling-axles';

type Contact = RailJoint & { frog?: boolean };

export const trackContacts = networkMemo((n: Network) => {
  const contacts: Record<string, Contact[]> = { ...railJoints(n) };
  for (const sw of n.switches) {
    const layout = n.turnouts.find((t) => t.switchId === sw.id);
    if (!layout) continue;
    sw.branches.forEach((id, i) => {
      const edge = n.edges[id];
      const d = layout.frogDistances[i];
      const distance = edge.from === sw.nodeId ? d : edge.geometry.length - d;
      if (distance < 0 || distance > edge.geometry.length) return;
      const at = layout.frog;
      const seed = Math.abs(Math.round(at.x * 37 + at.y * 17));
      contacts[id] = [...contacts[id], { at, distance, seed, frog: true }];
    });
  }
  return contacts;
});

export type Knock = {
  joint: Contact;
  vehicle: Vehicle;
  axle: number;
  delay: number;
  speed: number;
};
type Passage = {
  state: GameState;
  train: Consist;
  duration: number;
  knocks: Knock[];
};
const EPSILON = 1e-7;

function cross(
  { state, train, duration, knocks }: Passage,
  vehicle: Vehicle,
  axle: number,
  end: number,
  travel: number,
) {
  const { network } = state;
  const pos = locate(network, train.path, end);
  const joints = trackContacts(network);
  let start = pos.start;
  for (let i = pos.index; i >= 0; i--) {
    const { edgeId, direction } = train.path[i];
    const length = network.edges[edgeId].geometry.length;
    for (const joint of joints[edgeId]) {
      const at =
        start + (direction === 1 ? joint.distance : length - joint.distance);
      const remaining = end - at;
      if (remaining < -EPSILON || remaining >= travel - EPSILON) continue;
      const delay = duration * (1 - Math.max(0, remaining) / travel);
      knocks.push({ joint, vehicle, axle, delay, speed: train.speed });
    }
    if (start <= end - travel || !i) break;
    start -= network.edges[train.path[i - 1].edgeId].geometry.length;
  }
}

export function railKnocks(prev: GameState, state: GameState) {
  const duration = (state.time - prev.time) / state.speed;
  const knocks: Knock[] = [];
  if (!(duration > 0 && duration <= 0.5)) return knocks;
  for (const train of state.consists) {
    if (train.offstage) continue;
    const passage = { state, train, duration, knocks };
    let front = train.head;
    for (const id of train.vehicleIds) {
      const vehicle = state.vehicles[id];
      const center = front - vehicle.length / 2;
      front -= vehicle.length + COUPLER_GAP;
      const before = prev.vehicles[id];
      if (!before) continue;
      const travel = (vehicle.mileage - before.mileage) * 1000;
      if (travel <= 0 || travel > (state.time - prev.time) * 80) continue;
      for (const axle of axlesOf(vehicle))
        cross(passage, vehicle, axle, center + axle, travel);
    }
  }
  return knocks.sort((a, b) => a.delay - b.delay);
}
