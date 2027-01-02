import { exchangeYard } from './level-shunting';
import { updateTransports } from './economy-transport';
import { releaseUnloadedWagons } from './cargo-release';
import type {
  Consist,
  GameState,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { cargoBusy } from './cargo';
import { EPSILON } from './economy-state';
import { automaticConsist } from './freight';
import { cargoSpec, wagonClass } from './wagon-classes';
import { wagonLockedForTransfer } from './transfer-wagon-note';

function freeOrder(s: GameState, v: Vehicle) {
  const o = s.orders.find((x) => x.vehicleId === v.id);
  return !o;
}

export function idleWagon(s: GameState, v: Vehicle, c: Consist | undefined) {
  return (
    v.kind === 'wagon' &&
    s.expressGoods?.vehicleId !== v.id &&
    v.orderId === null &&
    v.load <= EPSILON &&
    !!wagonClass(v.model)?.goods &&
    !!c &&
    !c.offstage &&
    !automaticConsist(s, c) &&
    !cargoBusy(s, c) &&
    !wagonLockedForTransfer(s, v.id) &&
    freeOrder(s, v)
  );
}

export function idleWagons(s: GameState) {
  return s.consists
    .flatMap((c) => c.vehicleIds.map((id) => ({ v: s.vehicles[id], c })))
    .filter(({ v, c }) => idleWagon(s, v, c))
    .map(({ v }) => v)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function unassigned(t: TransportOrder) {
  return t.cancelled ? 0 : Math.max(0, t.amount - t.assigned);
}

export function wagonAllowed(
  s: GameState,
  t: Pick<TransportOrder, 'to'>,
  v: Vehicle,
) {
  const exchange = exchangeYard(s);
  if (!exchange) return true;
  if (exchange.wagons.includes(v.id)) return t.to === exchange.destination;
  return t.to !== exchange.destination || t.to === s.linked?.partner;
}

export function missingWagons(s: GameState, t: TransportOrder) {
  const open = unassigned(t);
  if (open <= EPSILON) return null;
  const models = [...new Set(Object.values(s.vehicles).map((v) => v.model))];
  const fits = models
    .map((m) => ({
      mark: wagonClass(m)?.mark,
      spec: cargoSpec(m, t.commodity),
    }))
    .filter((x) => x.spec)
    .sort((a, b) => b.spec!.amount - a.spec!.amount);
  if (!fits.length) return { count: 1, marks: [] as string[] };
  return {
    count: Math.ceil(open / fits[0].spec!.amount - EPSILON),
    marks: [...new Set(fits.map((f) => f.mark!))],
  };
}

export function reuseUnloadedWagons(s: GameState) {
  if (releaseUnloadedWagons(s)) updateTransports(s);
}
