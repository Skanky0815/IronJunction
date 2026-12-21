import { showVehicle, type AppCtx } from '../app/derive';
import type { Command } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { lessonEngine, lessonModel, handSwitch } from './steps';
import { boxActions } from './Highlight';

export function destination(ctx: AppCtx, action?: Command) {
  const { network } = ctx.state;
  const focus = ctx.controls.current?.focus;
  if (action?.type === 'driveTo' && ctx.sel.consist?.id === action.consistId) {
    const p = sample(network.edges[action.edgeId].geometry, action.distance);
    return { label: 'Ziel zeigen', show: () => focus?.(p, 9) };
  }
  const sw =
    action?.type === 'switch' && handSwitch(ctx.state, action.switchId);
  if (sw)
    return {
      label: sw.id + ' zeigen',
      show: () => focus?.(network.nodes[sw.nodeId].point, 20),
    };
  if (action && boxActions.includes(action.type)) return null;
  if (!action) return follow(ctx);
  return {
    label: 'Zur ' + lessonModel(ctx.state),
    show: () => showVehicle(ctx, lessonEngine(ctx.state)),
  };
}

export function follow(ctx: AppCtx) {
  return {
    label: 'Lok folgen',
    show: () => ctx.controls.current?.follow(lessonEngine(ctx.state)),
  };
}

export function SignalFocus({ ctx, target }: { ctx: AppCtx; target: string }) {
  const n = ctx.state.network;
  const signal = n.signals.find((sig) => 'jump-' + sig.id === target);
  if (!signal) return null;
  const { edgeId, distance } = signal.position;
  const focus = () =>
    ctx.controls.current?.focus(sample(n.edges[edgeId].geometry, distance), 9);
  return (
    <button className="secondary compact" data-guide={target} onClick={focus}>
      {signal.kind === 'distant' ? 'Vorsignal' : 'Signal'} {signal.id}
    </button>
  );
}
