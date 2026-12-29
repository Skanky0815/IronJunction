import { driverOf, dispatcherOf } from './level-voices';
import type {
  Consist,
  GameState,
  RadioCall,
  RadioTarget,
  ServiceId,
  TravelDirection,
  TrackLine,
} from '../shared/types';
import { portalNeighbour } from './line-run';
import { emit } from './engine-events';
import { NEIGHBOURS, neighbourOf } from './neighbours';
import { serviceEntry } from './service-portals';
import { portalOfLine } from './portals';
import { clock } from './special-trains';
import { trainLabel } from './train-numbers';
import type { VoiceLineId } from '../shared/voice-lines';
import { speakerLabel } from '../shared/characters';

type Kind = 'info' | 'success' | 'warning';

export function radio(
  s: GameState,
  call: RadioCall,
  message: string,
  kind: Kind = 'info',
) {
  emit(s, message, kind, call);
}

export const voiced = (
  call: RadioCall,
  id: VoiceLineId,
  vars: Record<string, string>,
): RadioCall => ({ ...call, line: { id, vars } });

function leadVehicle(s: GameState, c: Consist) {
  return (
    c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive') ??
    c.vehicleIds[0]
  );
}

export function driverCall(
  s: GameState,
  c: Consist,
  extra: RadioTarget[] = [],
): RadioCall {
  const id = leadVehicle(s, c);
  const name = trainLabel(c.train) || `Lok ${s.vehicles[id].number}`;
  const speaker = driverOf(s, id, c.train);
  return {
    role: 'driver',
    from: speakerLabel(speaker, name),
    targets: [{ kind: 'vehicle', id }, ...extra],
    ...(speaker ? { speaker } : {}),
  };
}

export function dispatcherCall(
  s: GameState,
  neighbourId: string,
  c: Consist,
): RadioCall {
  return {
    ...neighbourVoice(
      s,
      NEIGHBOURS[neighbourId]?.name ?? neighbourId,
      neighbourId,
    ),
    targets: [{ kind: 'vehicle', id: leadVehicle(s, c) }],
  };
}

export function stationCall(s: GameState, neighbourId: string): RadioCall {
  return {
    ...neighbourVoice(
      s,
      NEIGHBOURS[neighbourId]?.name ?? neighbourId,
      neighbourId,
    ),
    targets: [{ kind: 'industry', id: neighbourId }],
  };
}

export function reportReturnBlock(s: GameState, line: TrackLine) {
  const neighbour = neighbourOf(s.network, line.id).name;
  const station = s.network.stations?.[0]?.name;
  const route = station ? `Strecke ${neighbour}–${station}` : line.name;
  const link = portalOfLine(s.network, line.id).link;
  const neighbourId = link.kind === 'virtual' ? link.neighbourId : '';
  radio(
    s,
    {
      ...neighbourVoice(s, neighbour, neighbourId),
      targets: line.homeSignal ? [{ kind: 'signal', id: line.homeSignal }] : [],
      line: { id: 'block-free', vars: { neighbour, route } },
    },
    `Hier ${neighbour}, ${route} wieder frei.`,
    'success',
  );
}

function neighbourVoice(s: GameState, name: string, neighbourId: string) {
  const speaker = dispatcherOf(s, neighbourId);
  return {
    role: 'dispatcher' as const,
    from: speakerLabel(speaker, `Fdl ${name}`),
    ...(speaker ? { speaker } : {}),
  };
}

export function announceTrainCall(
  s: GameState,
  neighbourId: string,
  c: Consist,
  train: string,
  via: string,
  eta: string,
) {
  const neighbour = NEIGHBOURS[neighbourId]?.name ?? neighbourId;
  radio(
    s,
    voiced(dispatcherCall(s, neighbourId, c), 'train-announce', {
      train,
      via,
      eta,
      neighbour,
    }),
    `Ich schicke ${train}${via} in deine Richtung${eta}.`,
  );
}

export function announceByRadio(
  s: GameState,
  c: Consist,
  from: { service: ServiceId; direction: TravelDirection },
  trip: { to?: string; arrival: number | null },
) {
  const portal = serviceEntry(s.network, from.service, from.direction);
  const neighbour = portalNeighbour(portal);
  const via = trip.to ? ` nach ${trip.to}` : '';
  const eta =
    trip.arrival === null ? '' : `, Ankunft gegen ${clock(trip.arrival)}`;
  const message = `Ich schicke ${trainLabel(c.train)}${via} in deine Richtung${eta}.`;
  if (!neighbour) return emit(s, message);
  announceTrainCall(s, neighbour, c, trainLabel(c.train), via, eta);
}
