import { pointLoading } from './point-loading';
import { shuntingOwnsLoading } from './shunting-cargo';
import { ownVehicle } from './prices';
import type { CargoOrder, Consist, GameState } from '../shared/types';
import { stopped, powered } from './engine-guards';
import { automaticConsist } from './freight';
import { driveTo } from './engine-drive-commands';
import { cargoReason, cargoWaitReason, loadingTimeReason } from './cargo';
import { quarryGoal } from './quarry-goal';
import {
  quarryBusy,
  quarryOrder,
  QUARRY_CLOSE_TIME,
  QUARRY_OPEN_TIME,
  underQuarry,
} from './quarry-site';
import { emit } from './engine-events';
import { reportCargoJob } from './cargo-radio';

export function quarryOrders(s: GameState, c: Consist) {
  return c.vehicleIds.flatMap((id) =>
    s.orders.filter(
      (o) =>
        o.vehicleId === id &&
        pointLoading(s, o) &&
        o.phase === 'pending' &&
        s.vehicles[id].load < (o.plan ?? o.amount) - 1e-7,
    ),
  );
}
function loadingName(o?: CargoOrder) {
  return o?.commodity === 'Schnittholz' ? 'Holzverladung' : 'Schotterverladung';
}
function current(s: GameState, c: Consist) {
  return quarryOrder(s, c)!;
}
export function startQuarryLoading(
  s: GameState,
  c: Consist,
  selected?: string[],
  track?: string,
) {
  checkStart(s, c, selected);
  const orders = selectedOrders(s, c, selected, track);
  const goal = quarryGoal(s, c, orders[0].vehicleId, orders[0].site);
  driveTo(
    s,
    { type: 'driveTo', consistId: c.id, ...goal },
    { automatic: true, prepared: false },
  );
  c.quarry = {
    orderIds: orders.map((o) => o.id),
    index: 0,
    phase: 'position',
    elapsed: 0,
    stopped: false,
    startReported: false,
    closeGate: 1,
  };
  emit(
    s,
    orders[0].commodity === 'Schnittholz'
      ? 'Holzkran: Die Lok rückt die Wagen einzeln vor.'
      : 'Schotterverladung: Wagen werden einzeln unter den mittleren Auslauf gestellt.',
  );
}
export function stopQuarryLoading(s: GameState, c: Consist) {
  const q = c.quarry;
  if (!q) return;
  const o = current(s, c);
  if (o) delete o.stockWaitReported;
  if (q.phase === 'position') return void delete c.quarry;
  if (o?.phase === 'working') o.phase = 'pending';
  q.stopped = true;
  if (q.phase === 'close') return;
  q.closeGate =
    q.phase === 'open' ? Math.min(1, q.elapsed / QUARRY_OPEN_TIME) : 1;
  q.phase = 'close';
  q.elapsed = 0;
}
function close(c: Consist) {
  c.quarry!.phase = 'close';
  c.quarry!.elapsed = 0;
  c.quarry!.closeGate = 1;
}
function readyOrders(s: GameState, ids: string[]) {
  return s.orders.filter((o) => ids.includes(o.id) && o.phase === 'ready');
}
function next(s: GameState, c: Consist) {
  const q = c.quarry!;
  if (q.stopped || ++q.index >= q.orderIds.length) {
    const title = loadingName(s.orders.find((o) => o.id === q.orderIds[0]));
    delete c.quarry;
    c.status = title + (q.stopped ? ' unterbrochen' : ' abgeschlossen');
    if (q.stopped) emit(s, c.status, 'success');
    else reportCargoJob(s, readyOrders(s, q.orderIds));
    return;
  }
  q.phase = 'position';
  q.elapsed = 0;
  const o = current(s, c);
  if (!o || o.phase !== 'pending') return next(s, c);
  driveTo(
    s,
    {
      type: 'driveTo',
      consistId: c.id,
      ...quarryGoal(s, c, o.vehicleId, o.site),
    },
    { automatic: true, prepared: false },
  );
}
function position(s: GameState, c: Consist, o: CargoOrder) {
  if (c.journey || c.target !== null || c.speed > 0) return;
  if (c.stopReason !== 'destination' || !underQuarry(s, o.vehicleId, o.site))
    throw Error(
      'Verladung unterbrochen: Wagen hat die Ladestelle nicht erreicht.',
    );
  const reason = cargoReason(s, o);
  if (reason) throw Error(reason);
  const wait = cargoWaitReason(s, o);
  if (wait) return void (c.status = wait);
  c.quarry!.phase = 'open';
  c.quarry!.elapsed = 0;
}
function advance(s: GameState, c: Consist, dt: number) {
  const q = c.quarry!,
    o = current(s, c);
  if (!o || !c.vehicleIds.includes(o.vehicleId))
    throw Error('Wagenauftrag nicht mehr verfügbar.');
  if (q.phase === 'position') return position(s, c, o);
  if (q.phase === 'open') {
    const closed = loadingTimeReason(s, o);
    if (closed) return void (c.status = closed);
  }
  q.elapsed += dt;
  if (q.phase === 'open' && q.elapsed >= QUARRY_OPEN_TIME) {
    o.phase = 'working';
    q.phase = 'load';
    q.elapsed = 0;
  }
  if (q.phase === 'load' && o.phase === 'ready') close(c);
  if (q.phase === 'close' && q.elapsed >= QUARRY_CLOSE_TIME) return next(s, c);
  const wait = q.phase === 'load' ? cargoWaitReason(s, o) : null;
  c.status =
    wait ??
    `${loadingName(o)} · Wagen ${q.index + 1}/${q.orderIds.length} · ${s.vehicles[o.vehicleId].load.toFixed(1)}/${o.plan ?? o.amount} t`;
}
export function tickQuarryLoading(s: GameState, dt: number) {
  for (const c of s.consists) {
    if (!c.quarry) continue;
    try {
      advance(s, c, dt);
    } catch (error) {
      stopQuarryLoading(s, c);
      emit(
        s,
        error instanceof Error
          ? error.message
          : 'Schotterverladung unterbrochen.',
        'warning',
      );
    }
  }
}

function checkStart(s: GameState, c: Consist, selected?: string[]) {
  stopped(s, c);
  if (
    !powered(s, c) ||
    !c.vehicleIds.some(
      (id) =>
        s.vehicles[id].kind === 'locomotive' && ownVehicle(s.vehicles[id]),
    ) ||
    automaticConsist(s, c) ||
    c.movementMode !== 'shunt'
  )
    throw Error('Eigene Lok mit passenden Wagen als Rangierfahrt auswählen.');
  if (c.quarry) throw Error('Die Verladeanlage ist bereits belegt.');
  if (
    !(selected && shuntingOwnsLoading(s, c, selected)) &&
    s.shunting.some(
      (o) => o.status === 'running' && c.vehicleIds.includes(o.locomotiveId),
    )
  )
    throw Error('Rangierauftrag zuerst anhalten.');
}

function selectedOrders(
  s: GameState,
  c: Consist,
  selected?: string[],
  track?: string,
) {
  const orders = quarryOrders(s, c).filter(
    (o) =>
      (!selected || selected.includes(o.id)) &&
      (track === undefined || o.site === track),
  );
  if (selected && orders.length !== selected.length)
    throw Error('Wagenaufträge passen nicht zur Einzelverladung.');
  if (!orders.length)
    throw Error('Kein Wagen mit passendem Verladeauftrag im Verband.');
  const site = orders[0].site;
  if (selected && orders.some((o) => o.site !== site))
    throw Error('Nur Wagen für dieselbe Verladeanlage auswählen.');
  if (quarryBusy(s, site)) throw Error('Die Verladeanlage ist bereits belegt.');
  return orders.filter((o) => o.site === site);
}
