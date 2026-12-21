import type { Network, Point } from '../shared/types';
import { smokeboxSpan } from '../simulation/service-spans';
import { mapPickAt } from './map-pick-target';
import type { MapPick, PointerAction, WorldContext } from './world-view-types';

export function outdoorAction(
  network: Network,
  pick: MapPick,
): PointerAction | null {
  if (pick.kind === 'slagPit') return { kind: 'deslag', title: 'Entschlacken' };
  if (pick.kind !== 'track') return null;
  const span = smokeboxSpan(network, pick.edgeId);
  if (
    !span ||
    pick.edgeId !== span.edgeId ||
    pick.distance < span.low ||
    pick.distance > span.high
  )
    return null;
  return { kind: 'smokebox', title: 'Rauchkammer reinigen' };
}

export function outdoorPointer(
  ctx: WorldContext,
  p: Point,
  scale: number,
  click: boolean,
) {
  const { state, selection, onCommand } = ctx.props.current;
  if (
    selection?.kind !== 'vehicle' ||
    state.vehicles[selection.id]?.kind !== 'locomotive'
  )
    return false;
  const pick = mapPickAt(state, p, scale);
  const action = pick && outdoorAction(state.network, pick);
  if (!action || !pick || (pick.kind !== 'slagPit' && pick.kind !== 'track'))
    return false;
  const { edgeId } = pick;
  if (click) {
    const vehicleId = selection.id;
    if (action.kind === 'deslag')
      onCommand({ type: 'driveToSlagPit', vehicleId, edgeId });
    else onCommand({ type: 'driveToWorkshop', vehicleId, edgeId });
  } else {
    ctx.app.canvas.title =
      action.title + ' · ' + state.network.edges[edgeId].name;
    ctx.app.canvas.style.cursor = 'pointer';
  }
  return true;
}
