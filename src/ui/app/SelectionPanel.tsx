import { tablePlan } from '../../simulation/level-depot';
import { TurntablePanel } from './TurntablePanel';
import { InterlockingPanel } from '../InterlockingPanel';
import type { Interlocking } from '../../shared/types';
import type { AppCtx } from './derive';
import { VehicleDetails } from './VehicleDetails';
import { CrossingPanel } from './CrossingPanel';
import { TrackPanel } from './TrackPanel';

function BoxPanel({ ctx, box }: { ctx: AppCtx; box: Interlocking }) {
  const { hover } = ctx.ui;
  return (
    <InterlockingPanel
      state={ctx.state}
      box={box}
      onHover={hover.setHoveredLever}
      onRouteHover={hover.setHoveredRoute}
      onBlockHover={hover.setHoveredBlock}
      onNotice={ctx.ui.notify}
      command={ctx.command}
      select={ctx.ui.select}
      focus={(point) => ctx.controls.current?.focus(point)}
    />
  );
}

function InfrastructurePanel({ ctx }: { ctx: AppCtx }) {
  const { interlocking, crossing, edge } = ctx.sel;
  if (ctx.state.turntable && edge?.id === tablePlan(ctx.state.network).edge)
    return <TurntablePanel ctx={ctx} />;
  return interlocking ? (
    <BoxPanel ctx={ctx} box={interlocking} />
  ) : crossing ? (
    <CrossingPanel ctx={ctx} crossing={crossing} />
  ) : edge ? (
    <TrackPanel ctx={ctx} edge={edge} />
  ) : null;
}

export function SelectionPanel({ ctx }: { ctx: AppCtx }) {
  const { vehicle, consist } = ctx.sel;
  return (
    <>
      {vehicle && consist ? (
        <VehicleDetails ctx={ctx} vehicle={vehicle} consist={consist} />
      ) : (
        <InfrastructurePanel ctx={ctx} />
      )}
    </>
  );
}
