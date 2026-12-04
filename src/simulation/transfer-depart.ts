import type {
  Consist,
  GameState,
  TrainRun,
  TransferTrip,
  TravelDirection,
} from '../shared/types';
import { cargoBusy } from './cargo';
import { departureReady } from './economy-wagons';
import { driveTo } from './engine-drive-commands';
import { emit } from './engine-events';
import { automaticConsist } from './freight';
import { stationById } from './neighbour-stock';
import { exitGoal, portalById, portalPoint } from './portals';
import { ownVehicle } from './prices';
import { addEntry } from './timetable';
import { trainLabel } from './train-numbers';
import { applyCommand } from './engine';

const BASES = { Üb: 45000, Lz: 20000 } as const;
const CONTEXT = { automatic: false, prepared: false };

export function openTrip(s: GameState, locomotiveId: string) {
  return s.transfers.trips.find((t) => t.locomotiveId === locomotiveId) ?? null;
}

export function ownLocomotive(s: GameState, c: Consist) {
  return c.vehicleIds.find(
    (id) => s.vehicles[id].kind === 'locomotive' && ownVehicle(s.vehicles[id]),
  );
}

function stateReason(s: GameState, c: Consist) {
  if (c.offstage) return 'Der Zug steht nicht in Falkenried.';
  if (automaticConsist(s, c)) return 'Dieser Zug gehört zum Streckendienst.';
  if (c.speed !== 0 || c.target !== null || c.journey)
    return 'Zuerst anhalten.';
  if (c.service || cargoBusy(s, c)) return 'Arbeiten zuerst abschließen.';
  return null;
}

export function transferReason(s: GameState, c: Consist, neighbourId: string) {
  if (!stationById(s.network, neighbourId))
    return 'Unbekannter Nachbarbahnhof.';
  const loco = ownLocomotive(s, c);
  if (!loco) return 'Übergaben fahren nur mit einer eigenen Lok.';
  if (openTrip(s, loco)) return 'Diese Lok fährt bereits eine Übergabe.';
  const wagons = c.vehicleIds.filter(
    (id) => s.vehicles[id].kind !== 'locomotive',
  );
  if (wagons.some((id) => !departureReady(s, id)))
    return 'Wagenaufträge zuerst abschließen; nur abholbereite oder leere Wagen.';
  return stateReason(s, c);
}

export function directionOf(s: GameState, portalId: string): TravelDirection {
  const xs = s.network.portals.map((p) => portalPoint(s.network, p).x);
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
  return portalPoint(s.network, portalById(s.network, portalId)).x < middle
    ? 'west'
    : 'east';
}

export function nextTrain(
  s: GameState,
  c: Consist,
  direction: TravelDirection,
) {
  const category = c.vehicleIds.length > 1 ? 'Üb' : 'Lz';
  s.transfers.serial++;
  const number =
    BASES[category] + 2 * s.transfers.serial + (direction === 'east' ? 1 : 0);
  return { number, category } as TrainRun;
}

export function announce(
  s: GameState,
  train: TrainRun,
  plannedArrival: number | null = null,
) {
  addEntry(s, {
    service: 'freight',
    ...train,
    plannedArrival,
    plannedDeparture: null,
    arrival: null,
    departure: null,
    stamped: null,
  });
}

export function departTransfer(
  s: GameState,
  consistId: string,
  neighbourId: string,
) {
  const c = s.consists.find((x) => x.id === consistId);
  if (!c) throw Error('Unbekannter Verband.');
  const reason = transferReason(s, c, neighbourId);
  if (reason) throw Error(reason);
  const portalId = stationById(s.network, neighbourId)!.portalIds[0];
  const goal = exitGoal(s.network, portalById(s.network, portalId));
  const mode = c.movementMode;
  c.movementMode = 'train';
  try {
    driveTo(s, { type: 'driveTo', consistId, ...goal }, CONTEXT);
  } catch (error) {
    c.movementMode = mode;
    throw error;
  }
  const direction = directionOf(s, portalId);
  c.train = nextTrain(s, c, direction);
  announce(s, c.train);
  s.transfers.trips.push(newTrip(s, c, neighbourId, portalId, direction));
  emit(
    s,
    `${trainLabel(c.train)} nach ${stationById(s.network, neighbourId)!.name} angemeldet.`,
  );
}

function newTrip(
  s: GameState,
  c: Consist,
  neighbourId: string,
  portalId: string,
  direction: TravelDirection,
): TransferTrip {
  return {
    id: `uebergabe-${s.transfers.serial}`,
    consistId: c.id,
    locomotiveId: ownLocomotive(s, c)!,
    neighbourId,
    portalId,
    direction,
    train: c.train!,
    phase: 'ordered',
    orderedAt: s.time,
    departedAt: null,
    arrivedAt: null,
    returnAt: null,
    waitReason: '',
  };
}

export function cancelTransfer(s: GameState, locomotiveId: string) {
  const trip = openTrip(s, locomotiveId);
  if (trip?.phase !== 'ordered')
    throw Error(
      'Nur eine noch nicht abgefahrene Übergabe lässt sich abmelden.',
    );
  const c = s.consists.find((x) => x.id === trip.consistId);
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  s.timetable.entries = s.timetable.entries.filter(
    (e) => e.service !== 'freight' || e.number !== trip.train.number,
  );
  if (c) {
    delete c.train;
    if (c.journey || c.target !== null)
      applyCommand(s, { type: 'stop', consistId: c.id });
  }
  emit(s, `${trainLabel(trip.train)} abgemeldet.`);
}
