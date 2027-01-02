import { pruneEmptyConsists } from '../../src/simulation/track';
import type { LineRequest, LineTransfer } from '../../src/shared/linked-types';
import type { GameState } from '../../src/shared/types';
import { holderOf } from './line-office';
import {
  directLink,
  linkedSession,
  saveCheckpoint,
  stepSession,
  type Link,
  type LinkedSession,
} from './linked-session';
import { answerOffer, openOffers } from '../../src/linked/station';
import { globalId, localId } from '../../src/linked/vehicle-ids';
import { applyCommand } from '../../src/simulation/engine';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { assignLoad } from './freight-orders';
import { finishOrders } from './cargo';

export const T3 = 'falkenried/lok-01';
export const TIMBER = 'falkenried/rungenwagen';
export const FISH = 'westhafen/hafen-nm';

export const stationOf = (session: LinkedSession, id: string) =>
  session.stations.find((s) => s.id === id)!;

export function trainWith(session: LinkedSession, id: string, vehicle: string) {
  const local = localId(vehicle, id);
  return stationOf(session, id).state.consists.find((c) =>
    c.vehicleIds.includes(local),
  );
}

export function acceptAll(session: LinkedSession) {
  for (const station of session.stations)
    for (const offer of openOffers(station))
      if (!station.answers[offer.id]) answerOffer(station, offer.id, 'accept');
}

export function advance(session: LinkedSession, ticks: number) {
  for (let i = 0; i < ticks; i++) {
    acceptAll(session);
    stepSession(session);
  }
}

export function advanceUntil(
  session: LinkedSession,
  done: () => boolean,
  limit = 60000,
) {
  for (let i = 0; i < limit && !done(); i++) advance(session, 1);
  if (!done()) throw Error(`Nach ${limit} Takten nicht erreicht.`);
}

function takeOut(s: GameState, vehicleId: string) {
  const c = s.consists.find((x) => x.vehicleIds.includes(vehicleId))!;
  c.vehicleIds = c.vehicleIds.filter((id) => id !== vehicleId);
  pruneEmptyConsists(s);
}

export function sendTrain(
  session: LinkedSession,
  from: string,
  wagon: string,
  edgeId: string,
) {
  const station = stationOf(session, from);
  const { state, partner } = station;
  applyCommand(state, { type: 'interlockingMode', mode: 'automatic' });
  const local = localId(wagon, from);
  takeOut(state, local);
  const train = trainWith(session, from, T3)!;
  const rest = train.vehicleIds.filter((id) => id !== localId(T3, from));
  if (rest.length)
    state.consists.push({
      ...structuredClone(train),
      id: `${train.id}-rest`,
      vehicleIds: rest,
    });
  train.vehicleIds = [localId(T3, from), local];
  train.path = [{ edgeId, direction: 1 }];
  train.head = 180;
  applyCommand(state, {
    type: 'departTransfer',
    consistId: train.id,
    neighbourId: partner,
    formation: {
      ...transferFormation(state, train, partner),
      acceptViolations: true,
    },
  });
  if (!state.transfers.trips.some((t) => t.consistId === train.id))
    throw Error(state.events.at(-1)!.message);
  saveCheckpoint(session, station);
}

export function sendTimber(session: LinkedSession) {
  const { state } = stationOf(session, 'falkenried');
  finishOrders(state, ['rungenwagen']);
  sendTrain(session, 'falkenried', TIMBER, 'g4');
}

export function fishReady(session: LinkedSession) {
  const { state } = stationOf(session, 'westhafen');
  return state.orders.some(
    (o) => o.vehicleId === 'hafen-nm' && o.phase === 'ready',
  );
}

export function linkedGame(link: Link = directLink) {
  const session = linkedSession(link);
  const west = stationOf(session, 'westhafen');
  const home = stationOf(session, 'falkenried');
  assignLoad(home.state, 'rungenwagen', 'saw', 'westhafen', 'Schnittholz');
  assignLoad(west.state, 'hafen-nm', 'k1', 'falkenried', 'Seefisch');
  saveCheckpoint(session, home);
  west.state.interlockingMode = 'automatic';
  saveCheckpoint(session, west);
  return session;
}

export function arrivedAt(session: LinkedSession, id: string) {
  const c = trainWith(session, id, T3);
  return (
    !!c &&
    !c.offstage &&
    !c.journey &&
    c.speed === 0 &&
    !stationOf(session, id).state.transfers.trips.length
  );
}

export function copies(session: LinkedSession) {
  const found: Record<string, string[]> = {};
  for (const { id, state } of session.stations) {
    const locked = state.transfers.trips
      .filter((t) => t.link?.departing)
      .flatMap(
        (t) => state.consists.find((c) => c.id === t.consistId)!.vehicleIds,
      );
    for (const vehicle of Object.keys(state.vehicles))
      if (!locked.includes(vehicle))
        (found[globalId(vehicle, id)] ??= []).push(id);
  }
  return found;
}

export function misplaced(session: LinkedSession, fleet: string[]) {
  const found = copies(session);
  return fleet.filter((id) => {
    const at = found[id] ?? [];
    return at.length !== 1 || at[0] !== holderOf(session.office, id);
  });
}

export function randomLink(seed: number): Link {
  let state = seed;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  const waiting: Record<string, { at: number; request: LineRequest }[]> = {};
  const views: Record<string, LineTransfer[][]> = {};
  let step = 0;
  return {
    online: () => true,
    requests(station, requests) {
      step++;
      const queue = (waiting[station] ??= []);
      for (const request of requests)
        for (let n = 0; n < Math.floor(random() * 3); n++)
          queue.push({
            at: step + Math.floor(random() * 400),
            request: structuredClone(request),
          });
      const due = queue.filter((m) => m.at <= step);
      waiting[station] = queue.filter((m) => m.at > step);
      return due.map((m) => m.request).reverse();
    },
    view(station, transfers) {
      const history = (views[station] ??= []);
      history.push(transfers);
      if (history.length > 200) history.shift();
      if (random() < 0.3) return [];
      return history[Math.floor(random() * history.length)];
    },
  };
}
