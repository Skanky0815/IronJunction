import type {
  Consist,
  GameState,
  RadioCall,
  RadioTarget,
  ServiceId,
  TravelDirection,
  TrackLine,
} from '../shared/types';
import type { Portal } from '../shared/portal-types';
import { emit } from './engine-events';
import { NEIGHBOURS, neighbourOf } from './neighbours';
import { serviceEntry } from './service-portals';
import { portalOfLine } from './portals';
import { clock } from './special-trains';
import { trainLabel } from './train-numbers';
import type { VoiceLineId } from '../shared/voice-lines';
import {
  CHARACTERS,
  dispatcherOf,
  driverOf,
  speakerLabel,
} from '../shared/characters';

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
  const speaker = driverOf(id);
  return {
    role: 'driver',
    from: speakerLabel(speaker, name),
    targets: [{ kind: 'vehicle', id }, ...extra],
    speaker,
  };
}

export function dispatcherCall(
  s: GameState,
  neighbourId: string,
  c: Consist,
): RadioCall {
  return {
    ...neighbourVoice(
      NEIGHBOURS[neighbourId]?.name ?? neighbourId,
      neighbourId,
    ),
    targets: [{ kind: 'vehicle', id: leadVehicle(s, c) }],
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
      ...neighbourVoice(neighbour, neighbourId),
      targets: line.homeSignal ? [{ kind: 'signal', id: line.homeSignal }] : [],
      line: { id: 'block-free', vars: { neighbour, route } },
    },
    `Hier ${neighbour}, ${route} wieder frei.`,
    'success',
  );
}

function neighbourVoice(name: string, neighbourId: string) {
  const speaker = dispatcherOf(neighbourId);
  return {
    role: 'dispatcher' as const,
    from: speaker ? `${CHARACTERS[speaker].name} · Fdl ${name}` : `Fdl ${name}`,
    ...(speaker ? { speaker } : {}),
  };
}

function portalNeighbour(portal: Portal) {
  return portal.link.kind === 'virtual' ? portal.link.neighbourId : null;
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
  const train = trainLabel(c.train);
  radio(
    s,
    voiced(dispatcherCall(s, neighbour, c), 'train-announce', {
      train,
      via,
      eta,
    }),
    message,
  );
}
