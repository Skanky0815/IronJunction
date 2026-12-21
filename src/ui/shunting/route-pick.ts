import type { Command, GameState, ShuntStep } from '../../shared/types';
import type { MapPick, PointerAction } from '../../rendering/world-view-types';
import { serviceCommand, serviceStep } from '../../simulation/shunting-service';
import { cargoStep } from '../../simulation/station-loading';
import { pickStep } from './shunting-options';
import { cargoAtArrival } from '../../simulation/cargo-arrival';
import { siteIndustry } from '../../simulation/industries';
import { stationTrackAt } from '../../simulation/operating-track-spans';
import { withCargoHint } from './pick-action';
import type { StopMarker } from '../../shared/types';

function routeLoco(state: GameState, consistId: string | undefined) {
  const c = state.consists.find((c) => c.id === consistId);
  const loco = c?.vehicleIds.find(
    (id) => state.vehicles[id].kind === 'locomotive',
  );
  return c && loco ? { c, loco } : null;
}

function platformStopAt(state: GameState, pick: MapPick) {
  if (
    pick.kind !== 'track' ||
    !stationTrackAt(state.network, pick.edgeId, pick.distance)
  )
    return undefined;
  const stops = state.network.stopMarkers.filter(
    (marker) => marker.platform && marker.position.edgeId === pick.edgeId,
  );
  return stops.length === 1 ? stops[0] : undefined;
}

function platformDrive(marker: StopMarker): ShuntStep {
  const { edgeId, distance } = marker.position;
  return { kind: 'drive', edgeId, distance, label: marker.name };
}

function routeStep(
  state: GameState,
  consistId: string | undefined,
  pick: MapPick,
) {
  const own = routeLoco(state, consistId);
  if (!own) return null;
  const step = pickStep(state, own.loco, [], pick);
  if (!step) return null;
  const platform =
    step.kind === 'drive' && own.c.movementMode === 'train'
      ? platformStopAt(state, pick)
      : undefined;
  if (platform) return { ...own, step: platformDrive(platform), platform };
  const trainPullOut =
    step.kind === 'pullOut' && own.c.movementMode !== 'shunt';
  if (pick.kind !== 'track' || (!cargoStep(step) && !trainPullOut))
    return { ...own, step };
  const { edgeId, distance } = pick;
  const drive: ShuntStep = { kind: 'drive', edgeId, distance, label: '' };
  return { ...own, step: drive };
}

function commands(consistId: string, loco: string, step: ShuntStep): Command[] {
  if (step.kind === 'drive')
    return [
      {
        type: 'driveTo',
        consistId,
        edgeId: step.edgeId,
        distance: step.distance,
      },
    ];
  if (step.kind === 'pullOut')
    return [{ type: 'pullOut', consistId, signalId: step.signalId }];
  if (serviceStep(step)) return [serviceCommand(step, loco)];
  return [
    { type: 'planShunting', locomotiveId: loco, steps: [step] },
    { type: 'startShunting', locomotiveId: loco },
  ];
}

function cargoArrivalHint(
  state: GameState,
  { c, step }: NonNullable<ReturnType<typeof routeStep>>,
): PointerAction | undefined {
  if (step.kind !== 'drive') return;
  const orders = cargoAtArrival(state, c, step);
  const order = orders.find((o) => o.operation === 'unload') ?? orders[0];
  if (!order) return;
  const facility = siteIndustry(order.site, state)?.loadingFacility;
  const unload = order.operation === 'unload';
  return {
    kind: order.operation,
    title: unload ? 'Zum Entladen zustellen' : 'Zum Beladen zustellen',
    detail: facility?.requiresLocomotive
      ? 'Hier anhalten und den Ladeauftrag starten.'
      : 'Hier anhalten und die Wagen abkuppeln.',
  };
}

export function routeAction(
  state: GameState,
  consistId: string | undefined,
  pick: MapPick,
): PointerAction | null {
  const found = routeStep(state, consistId, pick);
  if (!found) return null;
  if ('platform' in found && found.platform)
    return {
      kind: 'drive',
      title: 'Bis zur H-Tafel fahren',
      detail: state.network.edges[found.platform.position.edgeId].name,
    };
  return (
    cargoArrivalHint(state, found) ??
    withCargoHint(state, found.loco, [], found.step)
  );
}

export function routeCommands(
  state: GameState,
  consistId: string | undefined,
  pick: MapPick,
): Command[] {
  const found = routeStep(state, consistId, pick);
  return found ? commands(found.c.id, found.loco, found.step) : [];
}
