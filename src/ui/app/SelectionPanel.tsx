import { InterlockingPanel } from '../InterlockingPanel';
import { SignalPanel } from '../SignalPanel';
import { signalPoint } from '../../rendering/signals';
import type { Interlocking, Signal } from '../../shared/types';
import type { AppCtx } from './derive';
import { VehicleDetails } from './VehicleDetails';
import { CrossingPanel } from './CrossingPanel';
import { SwitchPanel } from './SwitchPanel';
import { TrackPanel } from './TrackPanel';
import { IndustryPanel } from '../economy/IndustryPanel';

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
      focus={(point) => ctx.controls.current?.focus(point, 2)}
    />
  );
}

function SignalSelection({ ctx, signal }: { ctx: AppCtx; signal: Signal }) {
  return (
    <SignalPanel
      state={ctx.state}
      signal={signal}
      command={ctx.command}
      select={ctx.ui.select}
      focus={() =>
        ctx.controls.current?.focus(signalPoint(ctx.state.network, signal))
      }
    />
  );
}

function InfrastructurePanel({ ctx }: { ctx: AppCtx }) {
  const { interlocking, signal, crossing, sw, edge, industry } = ctx.sel;
  return industry ? (
    <IndustryPanel
      state={ctx.state}
      id={industry}
      onOpen={() => ctx.ui.panels.setIndustryDialog(industry)}
    />
  ) : interlocking ? (
    <BoxPanel ctx={ctx} box={interlocking} />
  ) : signal ? (
    <SignalSelection ctx={ctx} signal={signal} />
  ) : crossing ? (
    <CrossingPanel ctx={ctx} crossing={crossing} />
  ) : sw ? (
    <SwitchPanel ctx={ctx} sw={sw} />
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
