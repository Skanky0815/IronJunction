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
import { clock } from './special-trains';
import { trainLabel } from './train-numbers';

type Kind = 'info' | 'success' | 'warning';

export function radio(
  s: GameState,
  call: RadioCall,
  message: string,
  kind: Kind = 'info',
) {
  emit(s, message, kind, call);
}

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
  return {
    role: 'driver',
    from: `Lokführer · ${name}`,
    targets: [{ kind: 'vehicle', id }, ...extra],
  };
}

export function dispatcherCall(
  s: GameState,
  neighbourId: string,
  c: Consist,
): RadioCall {
  return {
    role: 'dispatcher',
    from: `Fdl ${NEIGHBOURS[neighbourId]?.name ?? neighbourId}`,
    targets: [{ kind: 'vehicle', id: leadVehicle(s, c) }],
  };
}

export function reportReturnBlock(s: GameState, line: TrackLine) {
  const neighbour = neighbourOf(s.network, line.id).name;
  const station = s.network.stations?.[0]?.name;
  const route = station ? `Strecke ${neighbour}–${station}` : line.name;
  radio(
    s,
    {
      role: 'dispatcher',
      from: `Fdl ${neighbour}`,
      targets: [{ kind: 'signal', id: line.homeSignal }],
    },
    `Hier ${neighbour}, ${route} wieder frei.`,
    'success',
  );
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
  radio(s, dispatcherCall(s, neighbour, c), message);
}
