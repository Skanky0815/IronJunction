import type { GameState } from '../../src/shared/types';
import { occupancy } from '../../src/simulation/track';
import type { Player } from './player';
import { stuckTrains, type Standstill } from './standstill';

const TOLERANCE = 0.05;
const GOODS_TOLERANCE = 0.5;

export type Watch = {
  goods: Map<string, number>;
  visits: number;
  faults: Set<string>;
  standstill: Standstill;
};

export function goodsBalance(s: GameState) {
  const sum = new Map<string, number>();
  const add = (id: string, n: number) => sum.set(id, (sum.get(id) ?? 0) + n);
  for (const site of s.economy.industries)
    for (const x of site.stores)
      add(x.commodity, x.amount - x.produced + x.consumed);
  for (const { vehicleId } of s.orders) {
    const v = s.vehicles[vehicleId];
    if (v.load > 0) add(v.cargo!, v.load);
  }
  return sum;
}

function overlaps(s: GameState) {
  const parts = occupancy(s);
  return parts.flatMap((a, i) =>
    parts
      .slice(i + 1)
      .filter(
        (b) =>
          b.edgeId === a.edgeId &&
          b.vehicleId !== a.vehicleId &&
          Math.min(a.high, b.high) - Math.max(a.low, b.low) > TOLERANCE,
      )
      .map((b) => `Überlappung ${a.vehicleId} und ${b.vehicleId}`),
  );
}

function repeated(ids: string[]) {
  return ids.filter((id, i) => ids.indexOf(id) !== i);
}

function assignments(s: GameState) {
  const orders = s.orders.filter((o) => o.phase !== 'collected');
  return [
    ...repeated(orders.map((o) => o.vehicleId)).map(
      (id) => `Wagen ${id} doppelt zugeteilt`,
    ),
    ...repeated(s.consists.flatMap((c) => c.vehicleIds)).map(
      (id) => `Fahrzeug ${id} in zwei Zügen`,
    ),
  ];
}

function goods(s: GameState, watch: Watch) {
  return [...goodsBalance(s)].flatMap(([commodity, amount]) => {
    const drift = amount - (watch.goods.get(commodity) ?? 0);
    if (Math.abs(drift) < GOODS_TOLERANCE) return [];
    return [`${commodity}: Bilanz stimmt nicht mehr`];
  });
}

function transfers(s: GameState, p: Player, watch: Watch) {
  const visits = (s.freight?.visit ?? 0) - watch.visits;
  return visits > p.requested ? ['Übergabe ohne Anforderung'] : [];
}

export function startWatch(s: GameState): Watch {
  return {
    goods: goodsBalance(s),
    visits: s.freight?.visit ?? 0,
    faults: new Set(),
    standstill: new Map(),
  };
}

export function inspect(s: GameState, p: Player, watch: Watch) {
  for (const fault of [
    ...overlaps(s),
    ...assignments(s),
    ...goods(s, watch),
    ...transfers(s, p, watch),
    ...stuckTrains(s, p, watch.standstill),
  ])
    watch.faults.add(fault);
}
