import { useChangeSound } from '../sound/useSounds';
import { useReducer, useState } from 'react';
import type {
  GameState,
  ShuntingOrder,
  ShuntingStatus,
} from '../../shared/types';
import { shuntingOrder } from '../../simulation/shunting-plan';
import type { AppCtx } from '../app/derive';
import { ShuntingEditor } from './ShuntingEditor';
import { stepTitle } from './shunting-options';

const STATUS: Record<ShuntingStatus, string> = {
  ready: 'bereit',
  running: 'läuft',
  paused: 'angehalten',
  done: 'erledigt',
  cancelled: 'abgebrochen',
};

type StepStateProps = { order: ShuntingOrder; state: GameState };

function StepState({ order, state }: StepStateProps) {
  return (
    <ol className="shunting-steps" aria-label="Schritte des Rangierauftrags">
      {order.steps.map((step, i) => {
        const status =
          i < order.current
            ? 'done'
            : i === order.current
              ? 'current'
              : 'pending';
        return (
          <li
            key={i}
            className={status}
            aria-current={status === 'current' ? 'step' : undefined}
          >
            <span>{stepTitle(step, state.network, state)}</span>
            {status === 'current' && order.reason && (
              <small>{order.reason}</small>
            )}
          </li>
        );
      })}
    </ol>
  );
}

type Action = 'startShunting' | 'pauseShunting' | 'cancelShunting';

function ControlButton({
  label,
  primary,
  guide,
  onClick,
}: {
  label: string;
  primary?: boolean;
  guide?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`${primary ? 'primary' : 'secondary'} compact`}
      data-guide={guide}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function controls(order: ShuntingOrder): [string, Action | 'edit', boolean][] {
  const { status } = order;
  const open = status === 'ready' || status === 'paused',
    running = status === 'running';
  const start = status === 'ready' ? 'Auftrag starten' : 'Fortsetzen';
  const all: [boolean, string, Action | 'edit', boolean][] = [
    [open, start, 'startShunting', true],
    [running, 'Anhalten', 'pauseShunting', false],
    [open || running, 'Abbrechen', 'cancelShunting', false],
    [!running, open ? 'Bearbeiten' : 'Neuer Auftrag', 'edit', false],
  ];
  return all
    .filter(([shown]) => shown)
    .map(([, label, action, primary]) => [label, action, primary]);
}

function Controls({
  ctx,
  order,
  onEdit,
}: {
  ctx: AppCtx;
  order: ShuntingOrder;
  onEdit: () => void;
}) {
  const run = (action: Action | 'edit') =>
    action === 'edit'
      ? onEdit()
      : ctx.command({ type: action, locomotiveId: order.locomotiveId });
  return (
    <div className="button-row">
      {controls(order).map(([label, action, primary]) => (
        <ControlButton
          key={label}
          label={label}
          primary={primary}
          guide={action === 'startShunting' ? 'shunting-start' : undefined}
          onClick={() => run(action)}
        />
      ))}
    </div>
  );
}

function OrderView(props: {
  ctx: AppCtx;
  order: ShuntingOrder;
  onEdit: () => void;
}) {
  return (
    <>
      <StepState order={props.order} state={props.ctx.state} />
      <Controls {...props} />
    </>
  );
}

function useOrderSound(order: ShuntingOrder | null, loco: string) {
  const steps = order?.status === 'ready' ? order.steps : undefined;
  useChangeSound(JSON.stringify(steps), 'pen', !!steps, loco);
}
export function ShuntingPanel({ ctx, loco }: { ctx: AppCtx; loco: string }) {
  const [editing, setEditing] = useState(false);
  const [pickRequest, requestPick] = useReducer((n: number) => n + 1, 0);
  const order = shuntingOrder(ctx.state, loco);
  useOrderSound(order, loco);
  const keep = order && (order.status === 'ready' || order.status === 'paused');
  return (
    <details
      className="depot-service shunting-panel"
      data-testid="shunting-panel"
      onToggle={(e) => e.currentTarget.open && !order && requestPick()}
    >
      <summary data-guide="shunting-summary">
        Rangierauftrag{order ? ` · ${STATUS[order.status]}` : ''}
      </summary>
      {order && !editing && (
        <OrderView ctx={ctx} order={order} onEdit={() => setEditing(true)} />
      )}
      {(editing || !order) && (
        <ShuntingEditor
          ctx={ctx}
          loco={loco}
          initial={keep ? order.steps : []}
          pickRequest={pickRequest}
          onClose={() => setEditing(false)}
        />
      )}
    </details>
  );
}
