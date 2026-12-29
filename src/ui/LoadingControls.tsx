import type { CargoOrder, Command, GameState } from '../shared/types';
import { canFinishLoading } from '../simulation/cargo-finish';

type Props = {
  state: GameState;
  orders: CargoOrder[];
  command: (c: Command) => void;
};

function action(state: GameState, o: CargoOrder) {
  if (canFinishLoading(state, o))
    return {
      label: 'Beladung abschließen',
      command: { type: 'finishLoading', orderId: o.id } as const,
    };
  if (o.held || (o.operation === 'unload' && o.phase === 'working'))
    return {
      label: o.held ? 'Entladung fortsetzen' : 'Entladung unterbrechen',
      command: { type: 'holdUnloading', orderId: o.id, held: !o.held } as const,
    };
  return null;
}

export function LoadingControls({ state, orders, command }: Props) {
  const actions = orders.flatMap((o) => {
    const next = action(state, o);
    return next ? [{ o, ...next }] : [];
  });
  if (!actions.length) return null;
  return (
    <div className="cargo-buttons">
      {actions.map(({ o, label, command: next }) => (
        <button key={o.id} className="secondary" onClick={() => command(next)}>
          {actions.length > 1
            ? `${label} · ${state.vehicles[o.vehicleId].number}`
            : label}
        </button>
      ))}
    </div>
  );
}
