import { wagonClass } from '../../simulation/wagon-classes';
import type {
  Command,
  Consist,
  GameState,
  Selection,
  Vehicle,
} from '../../shared/types';
import type { MapControls } from '../../rendering/WorldView';
import { cargoBusy } from '../../simulation/cargo';
import { vehiclePoses } from '../../simulation/track';
import { routeOperator } from '../../simulation/interlocking';
import { automaticConsist } from '../../simulation/freight';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import type { AppUi } from './useAppUi';
import { INDUSTRIES } from '../../simulation/industries';

export const clockMinutes = (time: number) =>
  new Date(time * 1000).toISOString().slice(11, 16);

export const clock = (time: number) =>
  new Date(time * 1000).toISOString().slice(11, 19);

export const locomotiveName = (vehicle: Vehicle) =>
  locomotiveClass(vehicle.model)?.name ?? vehicle.model;

export const wagonVariant = (vehicle: Vehicle) =>
  vehicle.kind === 'wagon' && vehicle.brakeCab
    ? ['omku', 'kr'].includes(wagonClass(vehicle.model)?.key ?? '')
      ? ' · mit offenem Bremserhaus'
      : ' · mit Bremserhaus'
    : '';

function consistFlags(state: GameState, consist: Consist | null | undefined) {
  const automatic = !!consist && automaticConsist(state, consist);
  const handling = !!consist && (cargoBusy(state, consist) || !!consist.quarry);
  const operator = !!consist && routeOperator(state, consist);
  const powered =
    !automatic &&
    consist?.vehicleIds.some((id) => state.vehicles[id].kind === 'locomotive');
  return { automatic, handling, operator, powered };
}

function deriveVehicle(state: GameState, selection: Selection) {
  const vehicle =
      selection?.kind === 'vehicle' ? state.vehicles[selection.id] : null,
    consist = vehicle
      ? state.consists.find((c) => c.vehicleIds.includes(vehicle.id))
      : null;
  const reservation = consist
    ? state.reservations.find((r) => r.consistId === consist.id)
    : null;
  return { vehicle, consist, reservation, ...consistFlags(state, consist) };
}

function findSelected<T extends { id: string }>(
  selection: Selection,
  kind: NonNullable<Selection>['kind'],
  items: T[],
) {
  return selection?.kind === kind
    ? items.find((x) => x.id === selection.id)
    : null;
}

function deriveInfrastructure(state: GameState, selection: Selection) {
  const edge =
    selection?.kind === 'track' ? state.network.edges[selection.id] : null;
  const sw = findSelected(selection, 'switch', state.network.switches);
  const turnout = sw
    ? state.network.turnouts.find((t) => t.switchId === sw.id)
    : null;
  const { interlockings, crossings, signals } = state.network;
  return {
    edge,
    sw,
    turnout,
    interlocking: findSelected(selection, 'interlocking', interlockings),
    crossing: findSelected(selection, 'crossing', crossings),
    signal: findSelected(selection, 'signal', signals),
    industry: findSelected(selection, 'industry', INDUSTRIES)?.id ?? null,
  };
}

export function deriveSelection(state: GameState, selection: Selection) {
  return {
    ...deriveVehicle(state, selection),
    ...deriveInfrastructure(state, selection),
  };
}

export type SelectionInfo = ReturnType<typeof deriveSelection>;

export type AppCtx = {
  state: GameState;
  command: (c: Command) => void;
  controls: { current: MapControls | null };
  ui: AppUi;
  sel: SelectionInfo;
  restore: (s: GameState) => void | Promise<void>;
};

export type VehicleProps = { ctx: AppCtx; vehicle: Vehicle; consist: Consist };

export function chooseVehicle(ctx: AppCtx, id: string) {
  ctx.ui.select({ kind: 'vehicle', id });
}

export function showVehicle(ctx: AppCtx, id: string) {
  chooseVehicle(ctx, id);
  const pose = vehiclePoses(ctx.state).find((p) => p.id === id);
  if (pose && !pose.offstage) ctx.controls.current?.focus(pose);
}
