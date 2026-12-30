import type {
  CargoOrder,
  Consist,
  GameState,
  ShuntStep,
} from '../../src/shared/types';
import { automaticConsist } from '../../src/simulation/freight';
import {
  collect,
  project,
  type Candidate,
} from '../../src/simulation/shunting-search';
import { formation } from '../../src/simulation/shunting-formation';
import { collectBehind } from '../../src/simulation/shunting-stands';
import { activeIndustries } from '../../src/simulation/industries';
import { freightNeighbours } from '../../src/simulation/level-freight';
import {
  exchangeYard,
  formationTracks,
  localTracks,
} from '../../src/simulation/level-shunting';
import { locate, occupancy } from '../../src/simulation/track';
import { ownVehicle } from '../../src/simulation/prices';
import { wayAround } from './escape';
import type { Player } from './player';

function spare(s: GameState, id: string, edgeId: string) {
  const v = s.vehicles[id];
  if (v.kind !== 'wagon' || v.load > 0) return false;
  const order = s.orders.find((o) => o.vehicleId === id);
  return !order || (order.phase === 'pending' && order.site !== edgeId);
}

function standing(s: GameState, c: Consist, edgeId: string) {
  return (
    !c.offstage &&
    c.speed === 0 &&
    c.target === null &&
    !automaticConsist(s, c) &&
    c.vehicleIds.every((id) => spare(s, id, edgeId))
  );
}

function inTheWay(s: GameState, group: Consist, edgeId: string) {
  const foreign = group.vehicleIds.some((id) => !ownVehicle(s.vehicles[id]));
  return (
    (foreign && freightNeighbours(s).length > 0) ||
    s.orders.some((o) => o.phase === 'pending' && o.site === edgeId)
  );
}

function parkingTracks(s: GameState) {
  if (freightNeighbours(s).length) return formationTracks(s);
  const yard = exchangeYard(s);
  const taken = new Set(occupancy(s).map((p) => p.edgeId));
  const reserved = [yard?.pickup, yard?.drop, yard?.arrival];
  return localTracks(s.network).extra.filter(
    (id) =>
      !taken.has(id) &&
      !reserved.includes(id) &&
      !activeIndustries(s).some((site) => site.id === id),
  );
}

function stage(s: GameState, node: Candidate, group: Consist, to: string) {
  const orders = group.vehicleIds.map((vehicleId) => ({ vehicleId, to }));
  const steps = formation(s, node.train, orders as CargoOrder[]);
  const { vehicleIds: wagonIds } = group;
  return (
    steps && [
      ...node.steps,
      ...steps,
      { kind: 'detach' as const, wagonIds, label: 'Leerwagen' },
    ]
  );
}

function park(s: GameState, node: Candidate, group: Consist) {
  const others = s.consists.filter(
    (x) => x !== group && !x.vehicleIds.includes(node.train.vehicleIds.at(-1)!),
  );
  const state = { ...s, consists: [node.train, ...others] };
  const [neighbour] = freightNeighbours(s);
  if (neighbour) return stage(state, node, group, neighbour);
  for (const edgeId of parkingTracks(s)) {
    const { length } = s.network.edges[edgeId].geometry;
    for (const share of [0.75, 0.25]) {
      const distance = length * share;
      if (!project(state, node.train, { edgeId, distance })) continue;
      const label = s.network.edges[edgeId].name;
      return [
        ...node.steps,
        { kind: 'drive' as const, edgeId, distance, label },
        {
          kind: 'detach' as const,
          wagonIds: group.vehicleIds,
          label: 'Leerwagen',
        },
      ];
    }
  }
  return null;
}

export function returnEmpties(s: GameState, p: Player): ShuntStep[] | null {
  const c = s.consists.find((x) => x.vehicleIds.includes(p.locomotiveId))!;
  const start = {
    train: { ...c, movementMode: 'shunt' as const },
    steps: [],
  };
  const tracks = parkingTracks(s);
  for (const group of s.consists) {
    if (group === c || group.offstage) continue;
    const { edgeId } = locate(s.network, group.path, group.head);
    if (tracks.includes(edgeId) || !standing(s, group, edgeId)) continue;
    if (!inTheWay(s, group, edgeId)) continue;
    const near = collect(s, start, group);
    for (const node of [near ?? [], collectBehind(s, start)(group)].flat()) {
      const steps = park(s, node, group);
      if (steps) return steps;
    }
  }
  return null;
}

export type Home = { edgeId: string; distance: number };

export function homeOf(s: GameState, locomotiveId: string): Home {
  const c = s.consists.find((x) => x.vehicleIds.includes(locomotiveId))!;
  const { edgeId, distance } = locate(s.network, c.path, c.head);
  return { edgeId, distance };
}

export function goHome(s: GameState, p: Player): ShuntStep[] | null {
  const at = homeOf(s, p.locomotiveId);
  const c = s.consists.find((x) => x.vehicleIds.includes(p.locomotiveId))!;
  if (c.vehicleIds.length > 1 || !formationTracks(s).includes(at.edgeId))
    return null;
  return wayAround(s, c, p.home, 'Lokschuppen');
}
